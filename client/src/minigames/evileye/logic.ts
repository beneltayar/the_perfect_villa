import { D, Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { MinigameModule, TickCtx } from '../../engine/types';
import { incomeMult } from '../../engine/multipliers';
import { earnNow } from '../../engine/tick';
import { spend } from '../../engine/wallet';
import { boostLive, fireBoost, tickBoost } from '../../engine/boost';
import { exportToOthers, milestoneMult, standardExport } from '../../content/balance';
import {
  BLESS_UNIT,
  BUCKET_SIZE,
  CHOICES,
  CLIENT_AVG,
  EYE_UPGRADES,
  GRADES,
  GRADE_WORTH,
  HEAT_SEC,
  HEAVY_CHANCE,
  HEAVY_MULT,
  HEAVY_POPS,
  HELPERS,
  INIT_NEED,
  INIT_SEC,
  PAGE_AT,
  PAGE_BONUS,
  PINCHES,
  POPS,
  POP_SEC,
  READERS,
  SALTS,
  SERVICES,
  SHAPES,
  STREAK_EVERY,
  STREAK_MULT,
  WORD_GROWTH,
  readerDef,
  serviceDef,
  type EyeUpgId,
  type Grade,
  type HelperId,
  type ReaderId,
  type ServiceDef,
} from './config';
import { newPan, newService, type EvilEyeState, type Pan } from './state';

const ey = (s: GameState): EvilEyeState => s.games.evileye;
const upgDef = (id: EyeUpgId) => EYE_UPGRADES.find((u) => u.id === id)!;

export const tierOf = (s: GameState): number => s.tiers.evileye ?? 0;
export const units = (n: number): Decimal => D(BLESS_UNIT).mul(n);
const lifetimeUnits = (s: GameState): Decimal => s.lifetime.blessings.div(BLESS_UNIT);

/** Dice for Heavy Eyes and the shapes (tests swap it for something predictable). */
let rng: () => number = () => Math.random();
export const setRng = (fn: () => number): void => {
  rng = fn;
};

// ---------- events (for sounds and banners) ----------

export type EyeEvent =
  | { kind: 'pop'; caught: boolean }
  | { kind: 'fooled' }
  | { kind: 'read'; grade: Grade; right: boolean; trial: boolean }
  | { kind: 'poured'; pay: Decimal; grade: Grade; tfu: boolean; page: string | null }
  | { kind: 'blessed'; service: string }
  | { kind: 'trialFailed'; service: string }
  | { kind: 'bucket'; pay: Decimal };
const listeners = new Set<(e: EyeEvent) => void>();
export function onEye(fn: (e: EyeEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit(e: EyeEvent): void {
  for (const fn of listeners) {
    try {
      fn(e);
    } catch {
      /* a sound must never spill the salt */
    }
  }
}

// ---------- the numbers ----------

/** Services bought (blessed or not), in menu order, and the ones open for clients. */
export const bought = (s: GameState): ServiceDef[] => SERVICES.filter((r) => ey(s).services[r.id]);
export const open = (s: GameState): ServiceDef[] => bought(s).filter((r) => ey(s).services[r.id].blessed);
export const saltOf = (s: GameState) => SALTS[ey(s).salt];
export const hiredReaders = (s: GameState) => READERS.filter((g) => ey(s).readers[g.id]);

/** Yanna's Notebook: a page per shape read Clear PAGE_AT times by hand, and one per reader's tricks. */
export const notebookPages = (s: GameState): number => SHAPES.filter((x) => (ey(s).shapes[x.id] ?? 0) >= PAGE_AT).length;
export const notebookMult = (s: GameState): number => 1 + PAGE_BONUS * (notebookPages(s) + hiredReaders(s).length);

const upgMult = (s: GameState): number => {
  const u = ey(s).upg;
  return 1.25 ** u.nazar * 1.25 ** u.hamsa * 1.5 ** u.pan;
};

/** Blessings per worth point of this service, before the grade bonus and Wedding Season. */
export function serviceValue(s: GameState, id: string): Decimal {
  const lv = ey(s).services[id]?.level ?? 0;
  return D(serviceDef(id).value * lv * milestoneMult(lv) * saltOf(s).mult * upgMult(s) * notebookMult(s)).mul(incomeMult(s, 'evileye'));
}

/** Clear readings pay this much more (Seven Candles). */
export const clearMult = (s: GameState): number => 1 + 0.25 * ey(s).upg.candles;
const gradePay = (s: GameState, g: Grade): number => GRADE_WORTH[g] * (g === 'clear' ? clearMult(s) : 1);

export const heatSec = (s: GameState): number => HEAT_SEC * 0.9 ** ey(s).upg.burner;
/** How long a pop can be caught. */
export const popSec = (s: GameState): number => POP_SEC * 1.15 ** ey(s).upg.rue;
export const popsFor = (p: Pan): number => (p.heavy ? HEAVY_POPS : POPS);

export const weddingLive = (s: GameState): boolean => boostLive(ey(s).wedding);
export const WEDDING_MULT = 2;
const weddingMult = (s: GameState): number => (weddingLive(s) ? WEDDING_MULT : 1);

/** A reader's grade after the Kabbalist's lessons: one better. */
export const readerGrade = (s: GameState, id: ReaderId): Grade => {
  const g = readerDef(id).grade;
  return ey(s).readers.kabbalist && g !== 'clear' ? GRADES[GRADES.indexOf(g) - 1] : g;
};
/** Readings per second per reader per service (Turkish Coffee and Wedding Season speed them up). */
export const readerSpeed = (s: GameState): number => 1.1 ** ey(s).upg.coffee * (weddingLive(s) ? 2 : 1);

/** Readings/s and worth/s the hired readers do of this service. */
export function readerFlow(s: GameState, service: string): { n: number; worth: number } {
  let n = 0;
  let worth = 0;
  for (const g of hiredReaders(s)) {
    const r = readerSpeed(s) / g.every;
    n += r;
    worth += r * gradePay(s, readerGrade(s, g.id)) * (g.double === service ? 2 : 1);
  }
  return { n, worth };
}

/** The table runs by itself once a reader is hired and the kid pours the bucket away. */
export const fullTable = (s: GameState): boolean => hiredReaders(s).length > 0 && ey(s).helpers.kid;

/** Blessings/s from the readers when the table runs by itself (0 until then). */
export function autoRate(s: GameState): Decimal {
  if (!fullTable(s)) return D(0);
  return open(s)
    .reduce((a, r) => a.add(serviceValue(s, r.id).mul(readerFlow(s, r.id).worth)), D(0))
    .mul(CLIENT_AVG * weddingMult(s));
}

/** A skilled hand: a reading about every 5s, mostly Clear. */
export const HAND_WORTH_PER_SEC = 0.38;
/** Blessings/s reading the stove's service yourself, on top of the table's own. */
export function handRate(s: GameState): Decimal {
  const p = ey(s);
  if (!p.services[p.service]?.blessed) return autoRate(s);
  return autoRate(s).add(
    serviceValue(s, p.service)
      .mul(HAND_WORTH_PER_SEC * clearMult(s) * CLIENT_AVG)
      .mul(weddingMult(s)),
  );
}

// ---------- the burner (by hand) ----------

/** The service on the burner: the one on trial, or the one on the stove. */
export const panService = (s: GameState): ServiceDef => serviceDef(ey(s).init?.id ?? ey(s).service);
export const onTrial = (s: GameState): boolean => !!ey(s).init;

/** The next client sits down: a fresh pan, and sometimes a Heavy Eye. */
export function nextClient(s: GameState): void {
  const p = ey(s);
  p.pan = { ...newPan(), heavy: rng() < HEAVY_CHANCE };
}

const afterSalt = (s: GameState) => (panService(s).circle ? 'circle' : 'heat');

/** A pinch of salt onto the burner cap; the third one is enough. */
export function pinch(s: GameState): boolean {
  const pan = ey(s).pan;
  if (pan.step !== 'salt') return false;
  if (!ey(s).services[panService(s).id]?.blessed && !onTrial(s)) return false;
  pan.pinches++;
  if (pan.pinches >= PINCHES) pan.step = afterSalt(s);
  return true;
}

/** The salt circle around the burner (spirits): closed, or with a gap the spirit slips through. */
export function drawCircle(s: GameState, closed: boolean): boolean {
  const pan = ey(s).pan;
  if (pan.step !== 'circle') return false;
  pan.closed = closed;
  pan.step = 'heat';
  return true;
}

/** Pick the shape the salt burns into, and the cards to choose from. */
function burnShape(pan: Pan): void {
  const shape = SHAPES[Math.floor(rng() * SHAPES.length) % SHAPES.length].id;
  const others = SHAPES.map((x) => x.id).filter((id) => id !== shape);
  const picks = [shape];
  while (picks.length < CHOICES && others.length) picks.push(others.splice(Math.floor(rng() * others.length) % others.length, 1)[0]);
  // Put the right one at a random place among the cards.
  const at = Math.floor(rng() * picks.length) % picks.length;
  [picks[0], picks[at]] = [picks[at], picks[0]];
  pan.shape = shape;
  pan.choices = picks;
}

/** A grain pops off the hot burner: caught, or missed (a black spot). The last one ends the heating. */
export function pop(s: GameState, caught: boolean): boolean {
  const pan = ey(s).pan;
  if (pan.step !== 'heat' || pan.pops >= popsFor(pan)) return false;
  pan.pops++;
  if (caught) pan.caught++;
  emit({ kind: 'pop', caught });
  if (pan.pops >= popsFor(pan)) {
    burnShape(pan);
    pan.step = 'read';
  }
  return true;
}

/** Tapped one of the dybbuk's fake pops: it counts as a miss. */
export function tapFake(s: GameState): boolean {
  const pan = ey(s).pan;
  if (pan.step !== 'heat' || !panService(s).fakes) return false;
  pan.fooled++;
  emit({ kind: 'fooled' });
  return true;
}

/** Slips in this reading: missed pops and fake ones tapped (less Red String), a gap in the circle, the wrong card. */
export function slips(s: GameState, pan = ey(s).pan): number {
  const missed = Math.max(0, pan.pops - pan.caught + pan.fooled - ey(s).upg.string);
  const gap = panService(s).circle && !pan.closed ? 1 : 0;
  return missed + gap + (pan.step === 'pour' && !pan.right ? 1 : 0);
}

/** Read the salt: pick a card. The reading's grade is set, and the salt waits to be swept away. */
export function readShape(s: GameState, card: string): boolean {
  const pan = ey(s).pan;
  if (pan.step !== 'read' || !pan.choices.includes(card)) return false;
  pan.right = card === pan.shape;
  pan.step = 'pour';
  const n = slips(s, pan);
  pan.grade = n === 0 ? 'clear' : n === 1 ? 'cloudy' : 'burnt';
  emit({ kind: 'read', grade: pan.grade, right: pan.right, trial: onTrial(s) });
  return true;
}

/**
 * Pour the burnt salt away: the client pays (or, on a trial, the teacher counts it) and the next one
 * sits down. Exported for the simulator, which plays the steps as odds.
 */
export function pour(s: GameState, earn: (pay: Decimal) => void = (pay) => earnNow(s, 'blessings', pay)): boolean {
  const p = ey(s);
  const pan = p.pan;
  if (pan.step !== 'pour' || !pan.grade) return false;
  const grade = pan.grade;
  p.readings[grade]++;
  p.streak = grade === 'clear' ? p.streak + 1 : 0;
  const tfu = grade === 'clear' && p.streak % STREAK_EVERY === 0;
  let page: string | null = null;
  if (grade === 'clear') {
    const had = p.shapes[pan.shape] ?? 0;
    p.shapes[pan.shape] = had + 1;
    if (had + 1 === PAGE_AT) page = pan.shape;
  }
  if (p.init) {
    if (grade === 'clear') p.init.clear++;
    const id = p.init.id;
    emit({ kind: 'poured', pay: D(0), grade, tfu, page });
    if (p.init.clear >= INIT_NEED) {
      p.services[id].blessed = true;
      p.init = null;
      p.service = id;
      emit({ kind: 'blessed', service: id });
    }
    nextClient(s);
    return true;
  }
  const svc = p.services[p.service];
  const pay = serviceValue(s, p.service)
    .mul(gradePay(s, grade) * (pan.heavy ? HEAVY_MULT : 1) * (tfu ? STREAK_MULT : 1))
    .mul(weddingMult(s));
  earn(pay);
  svc.read++;
  p.lastPay = pay.toString();
  emit({ kind: 'poured', pay, grade, tfu, page });
  nextClient(s);
  return true;
}

/** Pour the readers' bucket away: their readings pay. */
export function pourBucket(s: GameState, earn: (pay: Decimal) => void = (pay) => earnNow(s, 'blessings', pay)): boolean {
  const p = ey(s);
  if (p.bucket <= 0) return false;
  const pay = D(p.bucketPay);
  earn(pay);
  p.bucket = 0;
  p.bucketPay = '0';
  emit({ kind: 'bucket', pay });
  return true;
}

export const bucketFull = (s: GameState): boolean => ey(s).bucket >= BUCKET_SIZE - 1e-9;

/** Choose the service on the stove. */
export function setService(s: GameState, id: string): boolean {
  const p = ey(s);
  if (!p.services[id]?.blessed || p.service === id || p.init) return false;
  p.service = id;
  nextClient(s);
  return true;
}

/** Put a service you bought on trial: read INIT_NEED Clear ones of it in time to open it. */
export function startTrial(s: GameState, id: string): boolean {
  const p = ey(s);
  const svc = p.services[id];
  if (!svc || svc.blessed || p.init) return false;
  p.init = { id, t: 0, clear: 0 };
  nextClient(s);
  return true;
}

export function weddingSeason(s: GameState): boolean {
  return fireBoost(ey(s).wedding);
}

// ---------- tick ----------

function tick(s: GameState, ctx: TickCtx, dt: number): void {
  const p = ey(s);
  // The helpers: the jar pinches the salt in, the kid pours it away.
  if (p.helpers.jar && p.pan.step === 'salt' && (p.services[panService(s).id]?.blessed || p.init)) {
    p.pan.pinches = 3;
    p.pan.step = afterSalt(s);
  }
  if (p.helpers.kid && p.pan.step === 'pour') pour(s, (pay) => ctx.earn('blessings', pay));
  // The readers read every open service into the bucket; the kid pours it, or it waits for you.
  const svcs = open(s);
  if (hiredReaders(s).length && svcs.length) {
    let n = 0;
    let pay = D(0);
    for (const r of svcs) {
      const f = readerFlow(s, r.id);
      n += f.n * dt;
      pay = pay.add(serviceValue(s, r.id).mul(f.worth * dt * CLIENT_AVG * weddingMult(s)));
    }
    if (p.helpers.kid) {
      ctx.earn('blessings', pay);
    } else if (n > 0) {
      const k = Math.min(1, Math.max(0, BUCKET_SIZE - p.bucket) / n);
      p.bucket += n * k;
      p.bucketPay = D(p.bucketPay).add(pay.mul(k)).toString();
    }
  }
  if (p.helpers.kid && p.bucket > 0) pourBucket(s, (pay) => ctx.earn('blessings', pay));
  if (p.init) {
    p.init.t += dt;
    if (p.init.t >= INIT_SEC) {
      const id = p.init.id;
      p.init = null;
      nextClient(s);
      emit({ kind: 'trialFailed', service: id });
    }
  }
  tickBoost(p.wedding, dt);
}

// ---------- shop ----------

export function isAvailable(s: GameState, r: ServiceDef): boolean {
  return tierOf(s) >= r.tier && lifetimeUnits(s).gte(r.unlock);
}

export function nextService(s: GameState): { r: ServiceDef; cost: Decimal } | null {
  const r = SERVICES.find((x) => !ey(s).services[x.id]);
  return r ? { r, cost: units(r.cost) } : null;
}

/** Buy the next service. It opens once Yanna has read it on trial. */
export function buyService(s: GameState): boolean {
  const next = nextService(s);
  if (!next || !isAvailable(s, next.r) || !spend(s, 'blessings', next.cost)) return false;
  ey(s).services[next.r.id] = newService(false);
  return true;
}

export function wordCost(s: GameState, id: string, n: number): Decimal {
  return Decimal.sumGeometricSeries(n, units(serviceDef(id).word), WORD_GROWTH, ey(s).services[id].level - 1);
}

export function affordableWord(s: GameState, id: string): number {
  return Decimal.affordGeometricSeries(s.currencies.blessings, units(serviceDef(id).word), WORD_GROWTH, ey(s).services[id].level - 1).toNumber();
}

export function wordCount(s: GameState, id: string): number {
  const a = ey(s).buyAmt;
  return a === 'max' ? Math.max(1, affordableWord(s, id)) : a;
}

/** Word of Mouth: every reading of this service pays more. */
export function wordOfMouth(s: GameState, id: string, n = wordCount(s, id)): boolean {
  const svc = ey(s).services[id];
  if (!svc?.blessed || n < 1 || !spend(s, 'blessings', wordCost(s, id, n))) return false;
  svc.level += n;
  return true;
}

export function nextSalt(s: GameState): { cost: Decimal; tier: number; i: number } | null {
  const i = ey(s).salt + 1;
  return SALTS[i] ? { cost: units(SALTS[i].cost), tier: SALTS[i].tier, i } : null;
}

export function buySalt(s: GameState): boolean {
  const next = nextSalt(s);
  if (!next || tierOf(s) < next.tier || !spend(s, 'blessings', next.cost)) return false;
  ey(s).salt = next.i;
  return true;
}

export const readerCost = (id: ReaderId): Decimal => units(readerDef(id).cost);
export const readerShown = (s: GameState, id: ReaderId): boolean => tierOf(s) >= readerDef(id).tier;

export function hireReader(s: GameState, id: ReaderId): boolean {
  if (ey(s).readers[id] || !readerShown(s, id) || !spend(s, 'blessings', readerCost(id))) return false;
  ey(s).readers[id] = true;
  return true;
}

export const helperCost = (id: HelperId): Decimal => units(HELPERS.find((x) => x.id === id)!.cost);

export function hireHelper(s: GameState, id: HelperId): boolean {
  if (ey(s).helpers[id] || !spend(s, 'blessings', helperCost(id))) return false;
  ey(s).helpers[id] = true;
  return true;
}

export const upgradeCost = (id: EyeUpgId, level: number): Decimal => units(upgDef(id).base).mul(D(upgDef(id).growth).pow(level));

export const upgradeShown = (s: GameState, id: EyeUpgId): boolean => {
  if (tierOf(s) < upgDef(id).tier) return false;
  if (id === 'coffee') return hiredReaders(s).length > 0;
  return true;
};

export function buyUpgrade(s: GameState, id: EyeUpgId): boolean {
  const u = upgDef(id);
  const level = ey(s).upg[id];
  if (level >= u.max || !upgradeShown(s, id)) return false;
  if (!spend(s, 'blessings', upgradeCost(id, level))) return false;
  ey(s).upg[id] = level + 1;
  return true;
}

/** Export power: with the eye gone, everyone's luck turns. */
export const exportMult = (s: GameState): number => standardExport(lifetimeUnits(s));

export const evilEyeModule: MinigameModule = {
  id: 'evileye',
  tick,
  exports: (s) => exportToOthers('evileye', exportMult(s)),
};

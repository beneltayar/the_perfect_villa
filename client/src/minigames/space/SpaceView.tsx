import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { nextMilestone } from '../../content/balance';
import { fmt, fmtDuration } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { BuyButton, tut, TabDot } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { act, setUi, toast, ui, useGame, type SpaceTab } from '../../ui/store';
import { ParachuteSvg, RocketSvg } from './RocketSvg';
import {
  AUTOPILOT,
  AVRAMOON_SAYS,
  COUNTDOWN_SEC,
  DESCENT_SEC,
  ENGINES,
  FINS,
  IDLE_THROTTLE,
  SAT_BOOST,
  SPACE_UPGRADES,
  TIER_NAMES,
  type SpaceUpgId,
} from './config';
import {
  autoLaunchCost,
  autoRate,
  burnTime,
  buyAutoLaunch,
  buyAutopilot,
  buyBooster,
  buyEngine,
  buyFins,
  buyFuel,
  buySlot,
  buyUpgrade,
  canDeploy,
  deploy,
  engineOf,
  finsOf,
  flightKm,
  fuelCost,
  fuelCount,
  fuelMult,
  fullRate,
  isAvailable,
  maxSatMult,
  milesPerKm,
  nextAutopilot,
  nextBooster,
  nextEngine,
  nextFins,
  nextSlot,
  onFlight,
  satLife,
  satMult,
  tap,
  throttleFloor,
  tierOf,
  topSpeed,
  units,
  upgradeCost,
  upgradeShown,
} from './logic';
import { AvramoonSvg } from './AvramoonSvg';
import {
  chuteSound,
  countdownBeep,
  cutoffSound,
  deploySound,
  landSound,
  landmarkSound,
  liftoffSound,
  partSound,
  recordSound,
  thrustSound,
} from './sfx';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.miles.color;

/** km for people: one decimal while it's small, then the game's big-number format. */
export const fmtKm = (km: number): string => (km < 10 ? km.toFixed(1) : km < 1000 ? Math.floor(km).toString() : fmt(km)) + ' km';

export function SpaceView() {
  const s = useGame();
  const tier = tierOf(s);
  const r = s.games.space;
  const tabs: [SpaceTab, string, boolean?][] = [
    ['launch', 'Launch'],
    ['hangar', 'Hangar', catalogueReady(s, 'space')],
    ['control', 'Control', upgradesReady(s, 'space')],
    ['global', 'Global', globalsReady(s, 'space')],
  ];
  return (
    <section class="view game space" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="space">🚀 Avramoon's Space Agency</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'space'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> {r.autoLaunch ? `Crew flying: ${fmt(autoRate(s))} 🌙/s` : 'Tap fast, fly high.'}
        </span>
        <span class="small" style={{ color: COLOR }} title="Moon Miles per second, tapping the whole burn">
          flat out {fmt(fullRate(s))} 🌙/s
        </span>
      </div>
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.spaceTab === id ? ' active' : '') + tut(s, `space-tab-${id}`)} onClick={() => setUi({ spaceTab: id })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.spaceTab === 'launch' && <LaunchTab />}
      {ui.spaceTab === 'hangar' && <HangarTab />}
      {ui.spaceTab === 'control' && <ControlTab />}
      {ui.spaceTab === 'global' && <GlobalTab game="space" blurb="Global upgrades affect the whole game, not just the space agency." />}
    </section>
  );
}

function MuteButton() {
  const [, setV] = useState(0);
  return (
    <button
      class="mute-btn"
      title={soundOn() ? 'Sound on' : 'Sound off'}
      onClick={() => {
        setSound(!soundOn());
        setV((v) => v + 1);
      }}
    >
      {soundOn() ? '🔊' : '🔇'}
    </button>
  );
}

// ---------------- the launch pad ----------------

interface Banner {
  id: number;
  icon: string;
  text: string;
  kind: 'landmark' | 'record' | 'apogee';
}
interface Puff {
  id: number;
  x: number;
}
let uid = 0;

const SKY: [number, string, string][] = [
  [0, '#4aa3df', '#bfe6fb'],
  [0.35, '#2b5fb8', '#6fb2ea'],
  [0.65, '#151c4f', '#2d3f8f'],
  [1, '#04050d', '#11163a'],
];
const mix = (a: string, b: string, t: number): string => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
function skyAt(p: number): [string, string] {
  for (let i = 1; i < SKY.length; i++) {
    if (p <= SKY[i][0]) {
      const t = (p - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0]);
      return [mix(SKY[i - 1][1], SKY[i][1], t), mix(SKY[i - 1][2], SKY[i][2], t)];
    }
  }
  return [SKY[SKY.length - 1][1], SKY[SKY.length - 1][2]];
}

const CLOUDS = [
  { km: 2.5, x: 10, w: 70 },
  { km: 5, x: 58, w: 90 },
  { km: 8, x: 44, w: 60 },
  { km: 11, x: 12, w: 80 },
];
const LINES = [8, 22, 37, 63, 78, 91];

function LaunchTab() {
  const s = useGame();
  const r = s.games.space;
  const [banner, setBanner] = useState<Banner | null>(null);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [sats, setSats] = useState<number[]>([]);
  const [say, setSay] = useState<string | null>(null);
  const beat = useRef(-1);

  const show = (b: Omit<Banner, 'id'>, ms = 1800) => {
    const id = ++uid;
    setBanner({ ...b, id });
    setTimeout(() => setBanner((x) => (x?.id === id ? null : x)), ms);
  };
  const flySat = () => {
    const id = ++uid;
    setSats((xs) => [...xs, id]);
    setTimeout(() => setSats((xs) => xs.filter((x) => x !== id)), 1400);
  };

  useEffect(
    () =>
      onFlight((e) => {
        if (e.kind === 'liftoff') liftoffSound();
        else if (e.kind === 'cutoff') cutoffSound();
        else if (e.kind === 'landmark') {
          landmarkSound();
          show({ icon: e.icon, text: `Passed ${e.name}!`, kind: 'landmark' }, 1500);
        } else if (e.kind === 'apogee') {
          chuteSound();
          if (e.record) {
            recordSound();
            show({ icon: '🏆', text: `New record! ${fmtKm(e.km)}`, kind: 'record' }, 2600);
            setSay(AVRAMOON_SAYS[Math.floor(Math.random() * AVRAMOON_SAYS.length)]);
          } else show({ icon: '🌙', text: `${fmtKm(e.km)} · +${fmt(e.earned)} 🌙`, kind: 'apogee' }, 2200);
        } else if (e.kind === 'landed') landSound();
        else if (e.kind === 'deploy') {
          deploySound();
          flySat();
        }
      }),
    [],
  );

  // Countdown beeps.
  useEffect(() => {
    if (r.phase !== 'countdown') {
      beat.current = -1;
      return;
    }
    const n = Math.ceil((COUNTDOWN_SEC - r.t) / (COUNTDOWN_SEC / 3));
    if (n !== beat.current) {
      beat.current = n;
      countdownBeep(n <= 0);
    }
  });

  const press = () => {
    wakeAudio();
    const res = act((st) => tap(st));
    if (res === 'thrust') {
      thrustSound(s.games.space.thr);
      const p = { id: ++uid, x: Math.random() * 30 - 15 };
      setPuffs((ps) => [...ps.slice(-12), p]);
      setTimeout(() => setPuffs((ps) => ps.filter((x) => x.id !== p.id)), 650);
    }
  };

  // Space bar / Enter taps too, on a keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        press();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const deployNow = (e: Event) => {
    e.stopPropagation();
    wakeAudio();
    if (act((st) => deploy(st))) {
      deploySound();
      flySat();
    }
  };

  const apo = Math.max(1e-9, flightKm(s, 1));
  const flying = r.phase === 'burn' || r.phase === 'coast';
  const p = flying ? Math.min(1, Math.sqrt(r.alt / apo)) : r.phase === 'descent' ? Math.max(0, 1 - r.t / DESCENT_SEC) * Math.min(1, Math.sqrt(r.alt / apo)) : 0;
  const [top, bottom] = skyAt(p);
  const burning = r.phase === 'burn' || r.phase === 'countdown';
  const maxed = r.phase === 'burn' && r.thr >= 0.95;
  const shownAlt = r.phase === 'pad' || r.phase === 'countdown' ? 0 : r.alt;
  const thisFlight = milesPerKm(s).mul(shownAlt);
  const count = Math.max(1, Math.ceil((COUNTDOWN_SEC - r.t) / (COUNTDOWN_SEC / 3)));

  let hint: string;
  if (r.phase === 'pad') hint = r.autoLaunch ? 'The crew is fuelling up…' : 'Tap to launch 🚀';
  else if (r.phase === 'countdown') hint = 'Get ready to tap!';
  else if (r.phase === 'burn') hint = r.thr < 0.55 ? 'TAP FASTER!' : maxed ? '🔥 MAX THRUST 🔥' : 'Keep tapping!';
  else if (r.phase === 'coast') hint = 'Engine off · coasting';
  else hint = '🪂 Coming home';

  return (
    <>
      <div
        class={`launch-sky phase-${r.phase}` + (maxed ? ' shake' : '') + tut(s, 'space-pad')}
        style={{ background: `linear-gradient(to bottom, ${top}, ${bottom})`, '--stars': String(p) }}
        onPointerDown={(e) => {
          if (e.button === 0) press();
        }}
      >
        <div class={'stars' + (flying ? ' moving' : '')} />
        {CLOUDS.map((c, i) => {
          const y = 230 - (c.km - (r.phase === 'descent' ? 0 : shownAlt)) * 26;
          return y > -40 && y < 420 ? <div key={i} class="cloud" style={{ left: `${c.x}%`, top: `${y}px`, width: `${c.w}px` }} /> : null;
        })}
        {flying &&
          LINES.map((x, i) => <i key={i} class="speed-line" style={{ left: `${x}%`, animationDelay: `${(i * 0.13) % 0.5}s`, opacity: 0.1 + 0.6 * (r.phase === 'burn' ? r.thr : 0.2) }} />)}
        <div class="ground">
          <div class="tower" />
          <AvramoonSvg body cls="pad-avramoon" />
        </div>
        <div class={'rocket-wrap' + (flying ? ' up' : r.phase === 'descent' ? ' down' : '')}>
          {r.phase === 'descent' && <ParachuteSvg />}
          <RocketSvg engine={r.engine} fins={r.fins} boosters={r.boosters} nose={r.upg.nose} payload={r.payload > 0} thr={r.phase === 'countdown' ? 0.15 + r.thr * 0.4 : r.thr} burning={burning} />
          {puffs.map((pf) => (
            <span key={pf.id} class="exhaust" style={{ left: `calc(50% + ${pf.x}px)` }} />
          ))}
          {sats.map((id) => (
            <span key={id} class="sat-fly">
              🛰️
            </span>
          ))}
        </div>
        <div class="hud">
          <div class="alt">{fmtKm(shownAlt)}</div>
          <div class="hud-sub">
            {flying ? `${fmt(r.v)} km/s` : `🏆 ${fmtKm(r.best)}`}
            {flying && shownAlt > 0 && <span> · +{fmt(thisFlight)} 🌙</span>}
          </div>
          {r.phase === 'burn' && (
            <div class="fuel">
              <i style={{ width: `${Math.max(0, 100 * (1 - r.t / burnTime(s)))}%` }} />
            </div>
          )}
        </div>
        <div class={'thr-gauge' + (maxed ? ' max' : '')}>
          <i style={{ height: `${Math.round((r.phase === 'burn' || r.phase === 'countdown' ? r.thr : 0) * 100)}%` }} />
          <span>{maxed ? 'MAX' : 'THR'}</span>
        </div>
        {r.phase === 'countdown' && (
          <div key={count} class="countdown">
            {count}
          </div>
        )}
        {r.phase === 'burn' && r.t < 0.8 && <div class="countdown liftoff">LIFTOFF!</div>}
        {banner && (
          <div key={banner.id} class={'sky-banner ' + banner.kind}>
            <span class="banner-icon">{banner.icon}</span> {banner.text}
          </div>
        )}
        <div class={'sky-hint' + (r.phase === 'pad' && !r.autoLaunch ? ' pulse' : '') + (r.phase === 'burn' && r.thr < 0.55 ? ' urgent' : '')}>{hint}</div>
        {canDeploy(s) && (
          <button class="deploy-btn" onPointerDown={deployNow}>
            🛰️ Deploy
          </button>
        )}
      </div>
      <OrbitStrip />
      {say && (
        <div key={say} class="card avramoon-says">
          <AvramoonSvg cls="says-avramoon" /> <i>“{say}”</i>
        </div>
      )}
      <FuelCard />
    </>
  );
}

function OrbitStrip() {
  const s = useGame();
  const r = s.games.space;
  if (r.slots === 0) return null;
  const life = satLife(s);
  return (
    <div class="card orbit-strip">
      <div class="row between tight">
        <b class="small">🛰️ In orbit {r.sats.length}/{r.slots}</b>
        <span class="small" style={{ color: COLOR }}>
          {r.sats.length ? `+${Math.round((satMult(s) - 1) * 100)}% 🌙` : r.autopilot ? 'Autopilot deploys them' : 'Deploy one each flight'}
        </span>
      </div>
      <div class="orbit-slots">
        {Array.from({ length: r.slots }, (_, i) => {
          const t = r.sats[i];
          return (
            <div key={i} class={'orbit-slot' + (t ? ' on' : '')} style={t ? { '--left': `${(t / life) * 100}%` } : undefined}>
              {t ? (
                <>
                  <span>🛰️</span>
                  <small>{fmtDuration(t)}</small>
                </>
              ) : (
                <small>empty</small>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FuelCard() {
  const s = useGame();
  const r = s.games.space;
  const n = fuelCount(s);
  const cost = fuelCost(s, n);
  const next = nextMilestone(r.fuel);
  return (
    <div class="card coal-card">
      <div class="card-head">
        <span class="big-icon">🛢️</span>
        <div class="grow">
          <div class="card-title">
            Rocket Fuel <span class="chip">speed ×{fmt(fuelMult(r.fuel))}</span>
          </div>
          <div class="muted small">
            +10% per barrel{next ? `, ×2 at ${next}` : ''}. Grade {r.fuel}.
          </div>
        </div>
      </div>
      <div class="row gap">
        <BuyAmtToggle />
        <div class="grow">
          <BuyButton
            s={s}
            wide
            tutId="space-fuel"
            cur="miles"
            cost={cost}
            disabled={s.currencies.miles.lt(cost)}
            onClick={() => {
              wakeAudio();
              if (act((st) => buyFuel(st))) partSound();
            }}
            label={`🛢️ Buy fuel ×${n}`}
          />
        </div>
      </div>
    </div>
  );
}

function BuyAmtToggle() {
  const s = useGame();
  const amts: (1 | 10 | 'max')[] = [1, 10, 'max'];
  return (
    <div class="seg">
      {amts.map((a) => (
        <button
          key={String(a)}
          class={'seg-btn' + (s.games.space.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.space.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

// ---------------- the hangar ----------------

function HangarTab() {
  const s = useGame();
  const r = s.games.space;
  const tier = tierOf(s);
  const eng = engineOf(s);
  const ne = nextEngine(s);
  const fins = finsOf(s);
  const nf = nextFins(s);
  const nb = nextBooster(s);
  const buy = (fn: (st: typeof s) => boolean, msg?: string) => {
    wakeAudio();
    if (act(fn)) {
      partSound();
      if (msg) toast(msg);
    }
  };
  return (
    <>
      <div class="card hangar-hero">
        <RocketSvg engine={r.engine} fins={r.fins} boosters={r.boosters} nose={r.upg.nose} payload={r.slots > 0} thr={0.6} burning cls="hangar-rocket" />
        <div class="grow">
          <div class="card-title">Avramoon's rocket</div>
          <div class="muted small">
            Top speed {fmt(topSpeed(s))} km/s. A flat-out flight reaches about {fmtKm(flightKm(s, 1))}; your record is {fmtKm(r.best)}.
          </div>
        </div>
      </div>
      <ShopCard icon={eng.icon} title={`Engine: ${eng.name}`} desc={eng.flavor} chip={`×${fmt(eng.value)}`}>
        {ne ? (
          isAvailable(s, ne.e) ? (
            <BuyButton
              s={s}
              wide
              tutId="space-engine"
              cur="miles"
              cost={ne.cost}
              disabled={s.currencies.miles.lt(ne.cost)}
              onClick={() => buy((st) => buyEngine(st), `${ne.e.icon} ${ne.e.name} installed! ×100 speed.`)}
              label={`${ne.e.icon} Install the ${ne.e.name} (×${fmt(ne.e.value)})`}
            />
          ) : tier >= ne.e.tier ? (
            <div class="muted small">
              🔒 Next engine at {fmt(units(ne.e.unlock))} 🌙 earned in total (now {fmt(s.lifetime.miles)}).
            </div>
          ) : (
            <div class="muted small">🔒 Engines for Deep Space come with the villa's pool (stage 8).</div>
          )
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      <ShopCard icon="🪽" title={fins.name} desc="Fins keep the rocket pointing up. Better fins, more speed." chip={`×${fmt(fins.mult)}`}>
        {nf ? (
          tier >= nf.tier ? (
            <BuyButton
              s={s}
              wide
              cur="miles"
              cost={nf.cost}
              disabled={s.currencies.miles.lt(nf.cost)}
              onClick={() => buy((st) => buyFins(st), `🪽 ${FINS[nf.i].name} fitted! Speed ×${FINS[nf.i].mult / fins.mult}.`)}
              label={`Upgrade to ${FINS[nf.i].name} (×${fmt(FINS[nf.i].mult)})`}
            />
          ) : (
            <div class="muted small">🔒 Space-age fins with the villa's pool (stage 8).</div>
          )
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      <ShopCard icon="🧨" title={`Strap-on boosters (${r.boosters})`} desc="Each booster adds the main engine's speed again." chip={`×${1 + r.boosters}`}>
        {nb ? (
          tier >= nb.tier ? (
            <BuyButton s={s} wide tutId="space-booster" cur="miles" cost={nb.cost} disabled={s.currencies.miles.lt(nb.cost)} onClick={() => buy((st) => buyBooster(st))} label={`Strap on booster #${r.boosters + 1}`} />
          ) : (
            <div class="muted small">🔒 Heavy boosters with the villa's pool (stage 8).</div>
          )
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      <UpgradeCards tab="hangar" />
      <div class="section-title">Engines</div>
      {ENGINES.map((e, i) => (
        <div key={e.id} class={'card row tight engine-row' + (i === r.engine ? ' current' : i > r.engine ? ' future' : '')}>
          <span class="flavor-big">{i > r.engine && !isAvailable(s, e) ? '❔' : e.icon}</span>
          <div class="grow">
            <b>{i > r.engine && !isAvailable(s, e) ? '???' : e.name}</b> <span class="chip">×{fmt(e.value)}</span>
            <div class="muted small">{i < r.engine ? 'Retired' : i === r.engine ? 'Installed' : e.tier > tier ? 'Deep Space (villa stage 8)' : isAvailable(s, e) ? 'In the shop' : 'Not invented yet'}</div>
          </div>
        </div>
      ))}
    </>
  );
}

function UpgradeCards({ tab }: { tab: 'hangar' | 'control' }) {
  const s = useGame();
  const r = s.games.space;
  const tier = tierOf(s);
  const shown = SPACE_UPGRADES.filter((u) => u.tab === tab && upgradeShown(s, u.id));
  const locked = SPACE_UPGRADES.filter((u) => u.tab === tab && u.tier <= tier && u.unlock > 0 && !upgradeShown(s, u.id));
  return (
    <>
      {shown.map((u) => {
        const level = r.upg[u.id];
        const cost = upgradeCost(u.id, level);
        return (
          <ShopCard key={u.id} icon={u.icon} title={`${u.name} ${level}/${u.max}`} desc={u.desc} chip={effectText(s, u.id)}>
            {level >= u.max ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`space-upg-${u.id}`}
                cur="miles"
                cost={cost}
                disabled={s.currencies.miles.lt(cost)}
                onClick={() => {
                  wakeAudio();
                  if (act((st) => buyUpgrade(st, u.id))) partSound();
                }}
                label="Upgrade"
              />
            )}
          </ShopCard>
        );
      })}
      {locked.map((u) => (
        <div class="card muted small" key={u.id}>
          🔒 {u.icon} {u.name} at {fmt(units(u.unlock))} 🌙 earned in total.
        </div>
      ))}
    </>
  );
}

function effectText(s: ReturnType<typeof useGame>, id: SpaceUpgId): string {
  const r = s.games.space;
  if (id === 'tank') return `${burnTime(s).toFixed(1)}s burn`;
  if (id === 'nose') return `×${(1 + 0.2 * r.upg.nose).toFixed(1)}`;
  if (id === 'orbit') return fmtDuration(satLife(s));
  return `×${fmt(2 ** r.upg.sponsor)}`;
}

// ---------------- mission control ----------------

function ControlTab() {
  const s = useGame();
  const r = s.games.space;
  const tier = tierOf(s);
  const slot = nextSlot(s);
  const pilot = nextAutopilot(s);
  const buy = (fn: (st: typeof s) => boolean, msg?: string) => {
    wakeAudio();
    if (act(fn)) {
      partSound();
      if (msg) toast(msg);
    }
  };
  const launchCost = autoLaunchCost();
  return (
    <>
      <div class="card">
        <div class="card-head">
          <span class="big-icon">👨‍🚀</span>
          <div class="grow">
            <div class="card-title">Avramoon</div>
            <div class="muted small">
              Founder, CEO, chief engineer and only astronaut of the next great space agency. {r.flights} flights, {fmt(r.taps)} taps, record {fmtKm(r.best)}.
            </div>
          </div>
        </div>
      </div>
      <ShopCard
        icon="🛰️"
        title={r.slots ? `Satellite slots (${r.slots})` : 'Payload bay'}
        desc={`Carry a satellite on every flight and drop it off in orbit: +${Math.round(SAT_BOOST * 100)}% Moon Miles while it's up (${fmtDuration(satLife(s))}). One per slot, so the boost is capped at ×${(r.slots ? maxSatMult(s) : 1 + SAT_BOOST).toFixed(1)}.`}
      >
        {slot ? (
          tier >= slot.tier ? (
            <BuyButton
              s={s}
              wide
              tutId="space-slot"
              cur="miles"
              cost={slot.cost}
              disabled={s.currencies.miles.lt(slot.cost)}
              onClick={() => buy((st) => buySlot(st), r.slots ? '🛰️ Another satellite slot!' : '🛰️ Payload bay fitted! Tap Deploy during a flight.')}
              label={r.slots ? `Add slot #${r.slots + 1}` : 'Fit a payload bay'}
            />
          ) : (
            <div class="muted small">🔒 Bigger constellations with the villa's pool (stage 8).</div>
          )
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      <ShopCard icon="👷" title="Launch crew" desc="They roll the rocket back out and relaunch it whenever the pad is free, even while you're away. Untouched, it burns at a lazy 15% throttle.">
        {r.autoLaunch ? (
          <div class="maxed">HIRED</div>
        ) : (
          <BuyButton
            s={s}
            wide
            tutId="space-crew"
            cur="miles"
            cost={launchCost}
            disabled={s.currencies.miles.lt(launchCost)}
            onClick={() => buy((st) => buyAutoLaunch(st), '👷 Launch crew hired! Flights keep going while you’re away.')}
            label="Hire the launch crew"
          />
        )}
      </ShopCard>
      <ShopCard
        icon="🤖"
        title={`Autopilot ${r.autopilot}/${AUTOPILOT.length}`}
        desc={`Holds the throttle at least ${Math.round((pilot?.floor ?? throttleFloor(s)) * 100)}% open in the air and deploys satellites for you. Now: ${Math.round((r.autopilot ? throttleFloor(s) : IDLE_THROTTLE) * 100)}%.`}
      >
        {pilot ? (
          tier >= pilot.tier ? (
            <BuyButton
              s={s}
              wide
              tutId="space-autopilot"
              cur="miles"
              cost={pilot.cost}
              disabled={s.currencies.miles.lt(pilot.cost)}
              onClick={() => buy((st) => buyAutopilot(st), `🤖 Autopilot holds ${Math.round(pilot.floor * 100)}% throttle.`)}
              label={r.autopilot ? `Upgrade to ${Math.round(pilot.floor * 100)}%` : 'Install the autopilot'}
            />
          ) : (
            <div class="muted small">🔒 Smarter autopilots with the villa's pool (stage 8).</div>
          )
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      <UpgradeCards tab="control" />
      <div class="muted small pad">
        Flat out: ≈ {fmt(fullRate(s))} 🌙/s.{r.autoLaunch ? ` Crew alone: ≈ ${fmt(autoRate(s))} 🌙/s.` : ''}
      </div>
    </>
  );
}

function ShopCard({ icon, title, desc, chip, children }: { icon: string; title: string; desc: string; chip?: string; children: ComponentChildren }) {
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{icon}</span>
        <div class="grow">
          <div class="card-title">
            {title} {chip && <span class="chip">{chip}</span>}
          </div>
          <div class="muted small">{desc}</div>
        </div>
      </div>
      {children}
    </div>
  );
}

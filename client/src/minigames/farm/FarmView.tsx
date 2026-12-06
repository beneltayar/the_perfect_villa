import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { nextMilestone } from '../../content/balance';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { BuyButton, tut, TabDot } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { act, setUi, toast, ui, useGame, type FarmTab } from '../../ui/store';
import { CropSvg, SprinklerSvg, type Mood } from './CropSvg';
import { ELI_SAYS, FARM_UPGRADES, GIANT_MULT, GRID, SPRINKLER_UNLOCK, TIER_NAMES, VARIETIES, WET_SEC, variety, type Variety } from './config';
import {
  cabbageRain,
  raining,
  boostOf,
  buyLand,
  buySprinkler,
  buyUpgrade,
  eatCost,
  eatCount,
  eliMult,
  evaluate,
  feedEli,
  fieldRate,
  fieldSize,
  fieldUnits,
  isAvailable,
  isLearned,
  isRipe,
  learn,
  learnCost,
  nextLand,
  nextSprinkler,
  nextVariety,
  onHarvest,
  owned,
  plantGain,
  sprinklersFree,
  sprinklersUnlocked,
  tap,
  tierOf,
  units,
  upgradeCost,
  upgradeShown,
  type TapResult,
} from './logic';
import { EliSvg } from './EliSvg';
import { CHANNEL_MULT } from '../chaos/config';
import { clunkSound, comboSound, digSound, giantSound, harvestSound, munchSound, plantSound, rainSound, waterSound } from './sfx';
import { BoostCard } from '../../ui/BoostCard';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.cabbage.color;

export function FarmView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [FarmTab, string, boolean?][] = [
    ['field', 'Field'],
    ['seeds', 'Seeds', catalogueReady(s, 'farm')],
    ['shed', 'Shed', upgradesReady(s, 'farm')],
    ['global', 'Global', globalsReady(s, 'farm')],
  ];
  return (
    <section class="view game farm" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="farm">🥬 Eli's Cabbage Farm</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'farm'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> Swipe the field: plant, water, harvest.
        </span>
        <span class="small" style={{ color: COLOR }} title="What the field makes when it's kept wet and harvested on time">
          ≈ {fmt(fieldRate(s))} 🥬/s
        </span>
      </div>
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.farmTab === id ? ' active' : '') + tut(s, `farm-tab-${id}`)} onClick={() => setUi({ farmTab: id })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.farmTab === 'field' && <FieldTab />}
      {ui.farmTab === 'seeds' && <SeedsTab />}
      {ui.farmTab === 'shed' && <ShedTab />}
      {ui.farmTab === 'global' && <GlobalTab game="farm" blurb="Global upgrades affect the whole game, not just the farm." />}
    </section>
  );
}

// ---------------- the field ----------------

function FieldTab() {
  const s = useGame();
  const land = nextLand(s);
  const tool = ui.farmTool;
  return (
    <>
      <Toolbar />
      <ToolInfo />
      <Field />
      <RainCard />
      {land && tierOf(s) >= land.tier && (
        <BuyButton
          s={s}
          wide
          tutId="farm-land"
          cur="cabbage"
          cost={land.cost}
          disabled={s.currencies.cabbage.lt(land.cost)}
          onClick={() =>
            act((st) => {
              if (buyLand(st)) toast(`🚜 More land! The field is now ${fieldSize(st).w}×${fieldSize(st).h}.`);
            })
          }
          label={`🚜 Buy land (${fieldSize(s).w}×${fieldSize(s).h} → ${nextSize(s).w}×${nextSize(s).h})`}
        />
      )}
      {land && tierOf(s) < land.tier && <div class="card muted small">🔒 More land when the villa gets its garden (stage 6).</div>}
      <EliCard />
      {tool.kind === 'seed' && <div class="muted small pad">Tip: numbers on bare soil show how much planting the selected seed there would grow the whole field.</div>}
    </>
  );
}

const nextSize = (s: ReturnType<typeof useGame>) => {
  const lv = s.games.farm.land + 1;
  return { w: 3 + Math.ceil(lv / 2), h: 3 + Math.floor(lv / 2) };
};

function RainCard() {
  const s = useGame();
  return (
    <BoostCard
      cls="rain-card"
      boost={s.games.farm.rain}
      fire={cabbageRain}
      sound={rainSound}
      name="Cabbage Rain"
      art={<EliSvg cls="rain-eli" />}
      idle="Eli does his rain dance: every tile watered and crops grow ×2 for 30s."
      live="It's pouring! Everything's watered and growing twice as fast."
      button="🌧️ Rain dance"
      liveButton="🌧️"
      burst="CABBAGE RAIN!"
    />
  );
}

function EliCard() {
  const s = useGame();
  const f = s.games.farm;
  const n = eatCount(s);
  const cost = eatCost(s, n);
  const [say, setSay] = useState<{ t: string; k: number } | null>(null);
  const [munching, setMunching] = useState(false);
  const next = nextMilestone(f.eli);
  const size = 1 + Math.min(0.7, Math.log10(1 + f.eli) / 4.5);
  const feed = () => {
    wakeAudio();
    if (!act((st) => feedEli(st))) return;
    munchSound();
    setMunching(true);
    setTimeout(() => setMunching(false), 700);
    setSay((p) => ({ t: ELI_SAYS[Math.floor(Math.random() * ELI_SAYS.length)], k: (p?.k ?? 0) + 1 }));
  };
  return (
    <div class="card eli-card">
      <div class="eli-row">
        <div class="eli-avatar" key={say?.k ?? 0}>
          <EliSvg body munch={munching} cls="eli-face" style={{ width: `${48 * size}px` }} />
          {say && <span class="eli-nom">nom!</span>}
        </div>
        <div class="grow">
          <div class="card-title">
            Eli <span class="chip">every crop ×{fmt(eliMult(f.eli))}</span>
          </div>
          {say ? (
            <div class="eli-says" key={say.k}>
              “{say.t}”
            </div>
          ) : (
            <div class="muted small">Feed him cabbages: +10% per helping{next ? `, ×2 at ${next}` : ''}.</div>
          )}
        </div>
      </div>
      <div class="row gap">
        <BuyAmtToggle />
        <div class="grow">
          <BuyButton s={s} wide tutId="farm-feed" cur="cabbage" cost={cost} disabled={s.currencies.cabbage.lt(cost)} onClick={feed} label={`🥬 Feed Eli ×${n}`} />
        </div>
      </div>
      <div class="muted small">
        Fed {f.eli} times{next ? ` · next ×2 at ${next}` : ''}
      </div>
      {s.unlocked.includes('chaos') && s.games.chaos.channel > 0 && (
        <div class="small" style={{ color: '#4ade80', marginTop: 4 }}>
          📺 Idan's Channel 14: every crop ×{fmt(CHANNEL_MULT ** s.games.chaos.channel)}
        </div>
      )}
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
          class={'seg-btn' + (s.games.farm.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.farm.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

function Toolbar() {
  const s = useGame();
  const f = s.games.farm;
  const tool = ui.farmTool;
  // Best seeds first: they're the ones you plant most.
  const known = VARIETIES.filter((v) => isLearned(s, v.id)).reverse();
  return (
    <div class="farm-tools">
      {f.sprinklers > 0 && (
        <button class={'farm-tool' + (tool.kind === 'sprinkler' ? ' active' : '')} title="Sprinkler" onClick={() => setUi({ farmTool: { kind: 'sprinkler' } })}>
          <SprinklerSvg />
          <span class="tool-count">{sprinklersFree(s)}</span>
        </button>
      )}
      <button class={'farm-tool' + (tool.kind === 'dig' ? ' active' : '')} title="Shovel: pull up a crop or a sprinkler" onClick={() => setUi({ farmTool: { kind: 'dig' } })}>
        <span class="tool-emoji">🪏</span>
      </button>
      <span class="tool-sep" />
      {known.map((v) => (
        <button
          key={v.id}
          class={'farm-tool' + (tool.kind === 'seed' && tool.crop === v.id ? ' active' : '')}
          title={v.name}
          onClick={() => setUi({ farmTool: { kind: 'seed', crop: v.id } })}
        >
          <CropSvg id={v.id} />
        </button>
      ))}
    </div>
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

function ToolInfo() {
  const s = useGame();
  const tool = ui.farmTool;
  if (tool.kind === 'dig') return <div class="farm-info small muted">🪏 Shovel: tap a crop to pull it up, or a sprinkler to put it back in the shed.</div>;
  if (tool.kind === 'sprinkler')
    return (
      <div class="farm-info small muted">
        Sprinkler: place it on bare soil. It keeps the 8 tiles around it wet for good. {sprinklersFree(s)} left in the shed.
      </div>
    );
  const v = variety(tool.crop);
  return (
    <div class="farm-info small">
      <b>{v.name}</b> <span class="chip">×{fmt(v.value)}</span> <span class="muted">· {v.grow}s</span>
      <div class="muted">{v.ruleText}</div>
    </div>
  );
}

interface Pop {
  id: number;
  i: number;
  text: string;
  big: boolean;
  /** A cabbage that jumps out of the ground with the number. */
  crop?: string;
}

let popId = 0;

function Field() {
  const s = useGame();
  const f = s.games.farm;
  const { w, h } = fieldSize(s);
  const ev = evaluate(s);
  const tool = ui.farmTool;
  const [pops, setPops] = useState<Pop[]>([]);
  const [fx, setFx] = useState<Record<number, { kind: string; n: number }>>({});
  const down = useRef(false);
  const seen = useRef(new Set<number>());
  const combo = useRef(0);
  const lastAutoPop = useRef<Record<number, number>>({});

  const pop = (i: number, text: string, big = false, crop?: string) => {
    const p = { id: ++popId, i, text, big, crop };
    setPops((ps) => [...ps.slice(-11), p]);
    setTimeout(() => setPops((ps) => ps.filter((x) => x.id !== p.id)), big ? 1300 : 900);
  };
  const bump = (i: number, kind: string) => setFx((m) => ({ ...m, [i]: { kind, n: (m[i]?.n ?? 0) + 1 } }));

  // The Basket's harvests pop too (quietly, and not too often).
  useEffect(
    () =>
      onHarvest((hv) => {
        const now = performance.now();
        if (now - (lastAutoPop.current[hv.i] ?? 0) < 1500) return;
        lastAutoPop.current[hv.i] = now;
        bump(hv.i, 'pluck');
        pop(hv.i, (hv.giant ? '🌟 ' : '+') + fmt(hv.amount), hv.giant, hv.crop);
      }),
    [],
  );

  const feedback = (i: number, r: TapResult) => {
    if (!r) return;
    if (r.kind === 'harvest') {
      combo.current++;
      bump(i, 'pluck');
      if (r.h.giant) {
        giantSound();
        pop(i, `GIANT ×${GIANT_MULT}! +${fmt(r.h.amount)}`, true, r.h.crop);
      } else {
        harvestSound(combo.current - 1);
        pop(i, `+${fmt(r.h.amount)}`, false, r.h.crop);
      }
    } else if (r.kind === 'plant') {
      plantSound();
      bump(i, 'plant');
    } else if (r.kind === 'water') {
      waterSound();
      bump(i, 'splash');
    } else if (r.kind === 'sprinkler') {
      clunkSound();
      bump(i, 'plant');
    } else if (r.kind === 'dig') {
      digSound();
      bump(i, 'dig');
    }
  };

  const hit = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const t = el?.closest<HTMLElement>('[data-tile]');
    if (!t) return;
    const i = Number(t.dataset.tile);
    if (seen.current.has(i)) return;
    seen.current.add(i);
    feedback(
      i,
      act((st) => tap(st, i, ui.farmTool)),
    );
  };
  const end = () => {
    if (!down.current) return;
    down.current = false;
    if (combo.current >= 4) {
      comboSound(combo.current);
      const mid = Math.floor(h / 2) * GRID + Math.floor(w / 2);
      pop(mid, `🔥 ${combo.current} in one swipe!`, true);
    }
    combo.current = 0;
  };

  // Planting previews: how much the selected seed would grow the field on each bare tile.
  const layout = f.tiles.map((t) => (t.spr ? '#' : (t.crop ?? '.'))).join('') + w + h;
  const previews = useMemo(() => {
    const out: Record<number, number> = {};
    if (tool.kind !== 'seed') return out;
    const base = fieldUnits(s);
    if (base <= 0) return out;
    for (const i of owned(s)) {
      const t = f.tiles[i];
      if (!t.crop && !t.spr) out[i] = plantGain(s, i, tool.crop, base);
    }
    return out;
  }, [layout, tool.kind === 'seed' ? tool.crop : tool.kind]);

  return (
    <div class={'field-wrap' + (raining(s) ? ' raining' : '')}>
      <div
        class="field"
        style={{ gridTemplateColumns: `repeat(${w}, 1fr)` }}
        onPointerDown={(e) => {
          wakeAudio();
          down.current = true;
          seen.current.clear();
          combo.current = 0;
          try {
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
          } catch {
            /* fine without */
          }
          hit(e);
        }}
        onPointerMove={(e) => down.current && hit(e)}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {owned(s).map((i, k) => {
          const t = f.tiles[i];
          const ripe = isRipe(t);
          const wet = t.spr ? 0 : ev.sprinkled[i] ? 1 : t.wet / WET_SEC;
          const thirsty = !!t.crop && !ripe && wet <= 0;
          const boost = t.crop ? boostOf(ev, i) : 1;
          const stage: 0 | 1 | 2 = ripe ? 2 : t.g < 0.3 ? 0 : 1;
          const mood: Mood = ripe ? 'happy' : thirsty ? 'thirsty' : 'calm';
          const fxi = fx[i];
          const gain = previews[i];
          return (
            <div
              key={i}
              data-tile={i}
              class={'tile' + (ripe ? ' ripe' : '') + (thirsty ? ' thirsty' : '') + (ev.sprinkled[i] ? ' sprinkled' : '') + (k === 0 ? tut(s, 'farm-tile-0') : '')}
            >
              <div class="soil-wet" style={{ opacity: wet * 0.9 }} />
              <div class={'tile-in' + (fxi ? ` fx-${fxi.kind}` : '')} key={fxi ? `${fxi.kind}${fxi.n}` : 'x'}>
                {t.spr ? (
                  <SprinklerSvg />
                ) : t.crop ? (
                  <div class="crop-grow" style={{ transform: `scale(${ripe ? 1 : 0.45 + 0.45 * Math.min(1, t.g)})` }}>
                    <CropSvg id={t.crop} stage={stage} mood={mood} />
                  </div>
                ) : null}
              </div>
              {t.crop && !ripe && (
                <div class="grow-bar">
                  <i style={{ width: `${Math.min(1, t.g) * 100}%` }} />
                </div>
              )}
              {ripe && <span class="ripe-spark">✦</span>}
              {thirsty && <span class="thirst">💧</span>}
              {t.crop && boost > 1.01 && <span class="tile-boost">×{boost < 10 ? boost.toFixed(1) : fmt(boost)}</span>}
              {gain !== undefined && gain > 1.005 && (
                <span class={'gain' + (isBest(previews, gain) ? ' best' : '')}>+{gain >= 11 ? fmt((gain - 1) * 100) : Math.round((gain - 1) * 100)}%</span>
              )}
            </div>
          );
        })}
      </div>
      {pops.map((p) => {
        const x = p.i % GRID;
        const y = Math.floor(p.i / GRID);
        return (
          <div key={p.id} class={'field-pop' + (p.big ? ' big' : '')} style={{ left: `${((x + 0.5) / w) * 100}%`, top: `${((y + 0.4) / h) * 100}%` }}>
            {p.crop && (
              <span class="pop-crop">
                <CropSvg id={p.crop} />
              </span>
            )}
            {p.text}
          </div>
        );
      })}
      {raining(s) && <CabbageShower />}
    </div>
  );
}

/** Fixed positions, so the shower doesn't jump around on every re-render. */
const DROPS = Array.from({ length: 14 }, (_, k) => ({
  left: (k * 37 + 11) % 96,
  delay: ((k * 0.53) % 1.6).toFixed(2),
  dur: (1.3 + ((k * 0.29) % 0.8)).toFixed(2),
  size: 1 + ((k * 7) % 5) / 8,
  spin: k % 2 ? 1 : -1,
  y: (k * 23) % 85,
}));

/** Cabbage Rain: cabbages tumble out of the sky over the field. */
function CabbageShower() {
  return (
    <div class="cabbage-shower" aria-hidden="true">
      {DROPS.map((d, k) => (
        <span
          key={k}
          class="falling-cabbage"
          style={{ left: `${d.left}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s`, fontSize: `${d.size}rem`, ['--spin' as string]: `${d.spin * 360}deg`, ['--y' as string]: `${d.y}%` }}
        >
          🥬
        </span>
      ))}
    </div>
  );
}

/** The standout spot for the selected seed (none when every spot is the same). */
function isBest(p: Record<number, number>, g: number): boolean {
  const all = Object.values(p);
  const max = Math.max(...all);
  return g >= max * 0.999 && max > Math.min(...all) * 1.01;
}

// ---------------- seeds ----------------

function SeedsTab() {
  const s = useGame();
  const tier = tierOf(s);
  const open = VARIETIES.filter((v) => !isLearned(s, v.id) && isAvailable(s, v));
  const known = VARIETIES.filter((v) => isLearned(s, v.id));
  const next = nextVariety(s);
  return (
    <>
      <div class="muted small pad">
        Every variety is worth ×100 more than the last, and each one has a trick that depends on what grows next to it (the 8 tiles around). Mix and match.
      </div>
      {open.map((v) => (
        <SeedCard key={v.id} v={v} />
      ))}
      {open.length === 0 && <div class="card muted small">Eli is still hunting for rare seeds.</div>}
      {next && (
        <div class="card muted small">
          🔒 Next seeds at {fmt(units(next.unlock))} 🥬 earned in total (now {fmt(s.lifetime.cabbage)}).
        </div>
      )}
      {tier < 2 && <div class="card muted small">🔒 Fancier brassicas need a proper garden: the villa's stage 6.</div>}
      <div class="section-title">Your seeds ({known.length})</div>
      {known.map((v) => (
        <div class="card lesson" key={v.id}>
          <div class="seed-thumb">
            <CropSvg id={v.id} />
          </div>
          <div class="grow">
            <div class="card-title">
              {v.name} <span class="chip">×{fmt(v.value)}</span>
            </div>
            <div class="small">{v.ruleText}</div>
            <div class="muted small">Grows in {v.grow}s.</div>
          </div>
        </div>
      ))}
    </>
  );
}

function SeedCard({ v }: { v: Variety }) {
  const s = useGame();
  const cost = learnCost(v);
  return (
    <div class="card lesson">
      <div class="seed-thumb">
        <CropSvg id={v.id} />
      </div>
      <div class="grow">
        <div class="card-title">
          {v.name} <span class="chip">×{fmt(v.value)}</span>
        </div>
        <div class="muted small">{v.flavor}</div>
        <div class="small">{v.ruleText}</div>
        <BuyButton
          s={s}
          wide
          tutId={`farm-learn-${v.id}`}
          cur="cabbage"
          cost={cost}
          disabled={s.currencies.cabbage.lt(cost)}
          onClick={() =>
            act((st) => {
              if (learn(st, v.id)) {
                toast(`🌱 ${v.name} seeds! Pick them in the field's seed bar.`);
                setUi({ farmTool: { kind: 'seed', crop: v.id } });
              }
            })
          }
          label="Buy seeds"
        />
      </div>
    </div>
  );
}

// ---------------- the shed ----------------

function ShedTab() {
  const s = useGame();
  const f = s.games.farm;
  const tier = tierOf(s);
  const spr = nextSprinkler(s);
  const locked = FARM_UPGRADES.filter((u) => u.tier <= tier && !upgradeShown(s, u.id));
  return (
    <>
      <div class="card">
        <div class="card-head">
          <span class="big-icon">⛲</span>
          <div class="grow">
            <div class="card-title">
              Sprinklers <span class="count">{f.sprinklers}</span>
            </div>
            <div class="muted small">Takes a tile and keeps the 8 tiles around it wet forever. Pick it in the field's tool bar to place it.</div>
          </div>
        </div>
        {!sprinklersUnlocked(s) ? (
          <div class="muted small">🔒 At {fmt(units(SPRINKLER_UNLOCK))} 🥬 earned in total.</div>
        ) : spr && tier >= spr.tier ? (
          <BuyButton
            s={s}
            wide
            tutId="farm-sprinkler"
            cur="cabbage"
            cost={spr.cost}
            disabled={s.currencies.cabbage.lt(spr.cost)}
            onClick={() =>
              act((st) => {
                if (buySprinkler(st)) {
                  toast('⛲ New sprinkler! Pick it in the tool bar and place it on bare soil.');
                  setUi({ farmTool: { kind: 'sprinkler' } });
                }
              })
            }
            label="Buy a sprinkler"
          />
        ) : spr ? (
          <div class="muted small">🔒 More sprinklers with the villa's garden (stage 6).</div>
        ) : (
          <div class="maxed">MAX</div>
        )}
      </div>
      {FARM_UPGRADES.filter((u) => upgradeShown(s, u.id)).map((u) => {
        const level = f.upg[u.id];
        const maxed = level >= u.max;
        const cost = upgradeCost(u.id, level);
        return (
          <div class="card upgrade" key={u.id}>
            <div class="card-head">
              <span class="big-icon">{u.icon}</span>
              <div class="grow">
                <div class="card-title">
                  {u.name}{' '}
                  {u.max > 1 && (
                    <span class="count">
                      {level}/{u.max}
                    </span>
                  )}
                </div>
                <div class="muted small">{u.desc}</div>
              </div>
            </div>
            {maxed ? (
              <div class="maxed">{u.max > 1 ? 'MAX' : 'Owned'}</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`farm-upg-${u.id}`}
                cur="cabbage"
                cost={cost}
                disabled={s.currencies.cabbage.lt(cost)}
                onClick={() =>
                  act((st) => {
                    if (buyUpgrade(st, u.id) && u.max === 1) toast(`${u.icon} ${u.name}! ${u.desc}`);
                  })
                }
                label={u.max > 1 ? 'Upgrade' : 'Buy'}
              />
            )}
          </div>
        );
      })}
      {locked.map((u) => (
        <div class="card muted small" key={u.id}>
          🔒 {u.icon} {u.name} at {fmt(units(u.unlock))} 🥬 earned in total.
        </div>
      ))}
      {tier < 2 && <div class="card muted small">🔒 Grow Lights and the Golden Hoe arrive with the villa's garden (stage 6).</div>}
    </>
  );
}

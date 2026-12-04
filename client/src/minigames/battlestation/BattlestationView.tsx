import { useRef, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { BuyButton, tut, TabDot } from '../../ui/common';
import { GlobalTab } from '../../ui/GlobalTab';
import { globalsReady, upgradesReady } from '../../ui/shopDots';
import { act, setUi, toast, ui, useGame, type BsTab } from '../../ui/store';
import type { GameState } from '../../engine/state';
import { BS_UPGRADES, KIND_META, PARTS, PORT_META, TIER_NAMES, partDef, workbenchSize, type PartDef, type PartKind } from './config';
import {
  wifiSurge,
  benchCost,
  benchMaxed,
  benchSize,
  bitsRate,
  boardItem,
  buyBench,
  buyPart,
  buyUpgrade,
  checkFit,
  coolerMult,
  exportMult,
  findSpot,
  isUnlocked,
  layout,
  nextUnlock,
  overclockMult,
  ownedCount,
  placeItem,
  placed,
  priceOf,
  rgbMult,
  rigStats,
  shapeOf,
  spareOf,
  tierOf,
  units,
  unplug,
  upgradeCost,
} from './logic';
import { DX, DY, type Port, type Shape } from './shapes';
import type { Item } from './state';
import { BenelSvg } from './BenelSvg';
import { BoostCard } from '../../ui/BoostCard';
import { surgeSound } from './sfx';

const COLOR = CURRENCIES.bits.color;
const KIND_ORDER: PartKind[] = ['board', 'cpu', 'ram', 'gpu', 'storage', 'fpga', 'nic', 'cooler'];

export function BattlestationView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [BsTab, string, boolean?][] = [
    ['build', 'Build'],
    ['upgrades', 'Upgrades', upgradesReady(s, 'battlestation')],
    ['global', 'Global', globalsReady(s, 'battlestation')],
  ];
  return (
    <section class="view game bs" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <div class="game-title">🖥️ Benel's Battlestation</div>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'battlestation'))}
        </div>
      </div>
      <RigCard />
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.bsTab === id ? ' active' : '')} onClick={() => setUi({ bsTab: id })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.bsTab === 'build' && <BuildTab />}
      {ui.bsTab === 'upgrades' && <UpgradesTab />}
      {ui.bsTab === 'global' && <GlobalTab game="battlestation" blurb="Global upgrades affect the whole game, not just the rig." />}
    </section>
  );
}

// ---------------------------------------------------------------- rig summary

function RigCard() {
  const s = useGame();
  const st = rigStats(s);
  const oc = overclockMult(s);
  const rgb = rgbMult(s, st);
  const stats: [string, string, string][] = [
    ['🧠', 'Compute', fmt(st.compute * oc)],
    ['🟢', 'Memory', `×${fmt(1 + st.memory)}`],
    ['🎮', 'Graphics', `×${fmt(1 + st.graphics)}`],
    ['💽', 'Storage', `×${fmt(1 + st.storage)}`],
  ];
  if (st.fpga > 1) stats.push(['🧩', 'FPGA', `×${fmt(st.fpga)}`]);
  if (st.bus > 1) stats.push(['🚌', 'Bus', `×${fmt(st.bus)}`]);
  if (rgb > 1) stats.push(['🌈', 'RGB', `×${rgb.toFixed(2)}`]);
  return (
    <div class="card rig">
      <div class="row between tight">
        <span>
          Rig output <b style={{ color: COLOR }}>{fmt(bitsRate(s))} 💾/s</b>
        </span>
        <span class="muted small">exports ×{fmt(exportMult(s))}</span>
      </div>
      <div class="rig-stats">
        {stats.map(([icon, name, v]) => (
          <span key={name} class="rig-stat">
            {icon} {name} <b>{v}</b>
          </span>
        ))}
      </div>
      {!placed(s).some((i) => partDef(i.id).kind === 'board') && <div class="err small">No motherboard on the bench: the rig is off.</div>}
    </div>
  );
}

// ---------------------------------------------------------------- build tab

function BuildTab() {
  useGame();
  return (
    <>
      <BenelDesk />
      <SurgeCard />
      <HowItWorks />
      <Bench />
      <ActionBar />
      <BenchUpgrade />
      <Supplier />
    </>
  );
}

function SurgeCard() {
  const s = useGame();
  return (
    <BoostCard
      cls="surge-card"
      boost={s.games.battlestation.surge}
      fire={wifiSurge}
      sound={surgeSound}
      name="WiFi Surge"
      art="📶"
      idle="Benel reboots the router: Bits ×2 for 30s."
      live="Full bars! Every Bit flows twice as fast."
      button="📶 Surge!"
      liveButton="⚡"
      burst="WIFI SURGE!"
    />
  );
}

const BENEL_SAYS = [
  'RGB adds 10 FPS. Scientifically proven.',
  "Just one more upgrade, then I'll sleep.",
  'Cable management is a lifestyle.',
  "I don't have a problem. I have a build.",
  'Thermal paste: a pea, not a pizza.',
  'Ctrl+S is my cardio.',
];

/** What Benel says from his desk: warnings first, otherwise small talk that changes every few seconds. */
function benelSays(s: GameState): string {
  if (s.games.battlestation.notice) return s.games.battlestation.notice;
  if (!placed(s).some((i) => partDef(i.id).kind === 'board')) return 'No motherboard, no party. Put one on the bench!';
  if (ui.bsHold) return 'Careful, that part is static-sensitive!';
  return BENEL_SAYS[Math.floor(Date.now() / 9000) % BENEL_SAYS.length];
}

function BenelDesk() {
  const s = useGame();
  return (
    <div class="benel-desk">
      <span class="desk-monitor">🖥️</span>
      <BenelSvg body cls="desk-benel" />
      <div class="desk-top">
        <span>⌨️</span>
        <span>🖱️</span>
      </div>
      <div class="benel-bubble">
        <b>Benel</b>
        <span>{benelSays(s)}</span>
      </div>
    </div>
  );
}

const HELP_KEY = 'perfect-villa:bs-help-closed';
function HowItWorks() {
  const [closed, setClosed] = useState(() => {
    try {
      return localStorage.getItem(HELP_KEY) === '1';
    } catch {
      return false;
    }
  });
  if (closed) {
    return (
      <button class="btn small ghost help-toggle" onClick={() => setClosed(false)}>
        ❔ How it works
      </button>
    );
  }
  return (
    <div class="card help">
      <div class="card-title">🔧 How to build a rig</div>
      <ul class="small">
        <li>The motherboard's edges have coloured sockets. Every plug on a part must sit on a socket of the same colour.</li>
        <li>Buy a part from the Supplier, drag it onto the bench (or tap where it should go), rotate it, then plug it in.</li>
        <li>Output = 🧠 Compute × 🟢 Memory × 🎮 Graphics × 💽 Storage × 🧩 FPGA × 🚌 Bus. A balanced rig beats a lopsided one.</li>
        <li>
          Parts are yours for good: they can't be sold. An unplugged part waits in the Supplier list with a Use button. A bigger bench fits
          bigger boards.
        </li>
      </ul>
      <div class="ports-legend">
        {Object.values(PORT_META).map((p) => (
          <span key={p.name} class="legend-item">
            <span class="legend-swatch" style={{ background: p.color }} /> {p.name}
          </span>
        ))}
      </div>
      <button
        class="btn small"
        onClick={() => {
          try {
            localStorage.setItem(HELP_KEY, '1');
          } catch {
            /* ignore */
          }
          setClosed(true);
        }}
      >
        Got it
      </button>
    </div>
  );
}

/** The cell of a shape closest to its middle; the ghost follows your finger by this cell. */
function pivotOf(sh: Shape): [number, number] {
  const mx = sh.cells.reduce((a, c) => a + c[0], 0) / sh.cells.length;
  const my = sh.cells.reduce((a, c) => a + c[1], 0) / sh.cells.length;
  return sh.cells.reduce((best, c) => (Math.hypot(c[0] - mx, c[1] - my) < Math.hypot(best[0] - mx, best[1] - my) ? c : best));
}

function itemOf(s: GameState, uid: number): Item | undefined {
  return s.games.battlestation.items.find((i) => i.uid === uid);
}

/** Pick up a part: it follows your finger on the bench until you plug it in. */
function startHold(s: GameState, it: Item, near?: { x: number; y: number }) {
  const { w, h } = benchSize(s);
  const sh0 = shapeOf(it.id, it.rot);
  // Default to the middle of the bench, so a new board leaves room on every side.
  const spot = findSpot(s, it.id, it.rot, near?.x ?? (w - sh0.w) / 2, near?.y ?? (h - sh0.h) / 2);
  const sh = shapeOf(it.id, spot?.rot ?? it.rot);
  setUi({
    bsHold: spot
      ? { uid: it.uid, ...spot }
      : {
          uid: it.uid,
          rot: it.rot,
          x: Math.max(0, Math.floor((w - sh.w) / 2)),
          y: Math.max(0, Math.floor((h - sh.h) / 2)),
        },
    bsSel: 0,
  });
}

function Bench() {
  const s = useGame();
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const { w, h } = benchSize(s);
  const L = layout(s);
  const hold = ui.bsHold;
  const heldItem = hold ? itemOf(s, hold.uid) : undefined;
  if (hold && !heldItem) setTimeout(() => setUi({ bsHold: null }), 0);
  const heldShape = heldItem && hold ? shapeOf(heldItem.id, hold.rot) : null;
  const fit = heldItem && hold ? checkFit(s, heldItem.id, hold.x, hold.y, hold.rot, L) : null;
  const wantTypes = new Set(heldShape?.ports.map((p) => p.t));
  const st = rigStats(s);

  const cellAt = (e: PointerEvent | MouseEvent): [number, number] | null => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return null;
    const x = Math.floor(((e.clientX - r.left) / r.width) * w);
    const y = Math.floor(((e.clientY - r.top) / r.height) * h);
    return x >= 0 && y >= 0 && x < w && y < h ? [x, y] : null;
  };
  const moveGhost = (e: PointerEvent) => {
    if (!hold || !heldShape) return;
    const c = cellAt(e);
    if (!c) return;
    const [px, py] = pivotOf(heldShape);
    const x = Math.max(0, Math.min(w - heldShape.w, c[0] - px));
    const y = Math.max(0, Math.min(h - heldShape.h, c[1] - py));
    if (x !== hold.x || y !== hold.y) setUi({ bsHold: { ...hold, x, y } });
  };

  const items = placed(s);
  return (
    <div
      ref={ref}
      class={'bench' + (hold ? ' holding' : '')}
      style={{ '--w': w, '--h': h, aspectRatio: `${w} / ${h}` }}
      onPointerDown={(e) => {
        if (!hold) return;
        dragging.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        moveGhost(e);
      }}
      onPointerMove={(e) => dragging.current && moveGhost(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onClick={(e) => {
        if (hold) return;
        const c = cellAt(e);
        const uid = c ? L.occ[c[1] * w + c[0]] : 0;
        setUi({ bsSel: uid === ui.bsSel ? 0 : uid });
      }}
    >
      {items.map((it) => (
        <Piece
          key={it.uid}
          w={w}
          h={h}
          shape={shapeOf(it.id, it.rot)}
          x={it.x}
          y={it.y}
          def={partDef(it.id)}
          cls={(ui.bsSel === it.uid ? ' sel' : '') + (st.cooled.has(it.uid) ? ' cooled' : '')}
          sockets={partDef(it.id).kind === 'board' ? { L, want: wantTypes } : undefined}
        />
      ))}
      {heldItem && hold && heldShape && (
        <Piece w={w} h={h} shape={heldShape} x={hold.x} y={hold.y} def={partDef(heldItem.id)} cls={' ghost' + (fit?.ok ? ' ok' : ' bad')} />
      )}
    </div>
  );
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** One part (or the board) on the bench: its cells, outline, ports and icon. */
function Piece(props: {
  w: number;
  h: number;
  shape: Shape;
  x: number;
  y: number;
  def: PartDef;
  cls: string;
  sockets?: { L: ReturnType<typeof layout>; want: Set<string> };
}) {
  const { w, h, shape, x, y, def, cls, sockets } = props;
  const own = new Set(shape.cells.map(([cx, cy]) => `${cx},${cy}`));
  const mx = shape.cells.reduce((a, c) => a + c[0], 0) / shape.cells.length;
  const my = shape.cells.reduce((a, c) => a + c[1], 0) / shape.cells.length;
  const color = KIND_META[def.kind].color;
  return (
    <>
      {shape.cells.map(([cx, cy]) => {
        const edge = (d: number) => !own.has(`${cx + DX[d]},${cy + DY[d]}`);
        return (
          <div
            key={`c${cx},${cy}`}
            class={
              'pc ' + def.kind + cls + (edge(0) ? ' en' : '') + (edge(1) ? ' ee' : '') + (edge(2) ? ' es' : '') + (edge(3) ? ' ew' : '')
            }
            style={{
              left: pct(x + cx, w),
              top: pct(y + cy, h),
              width: `calc(${pct(1, w)} + 0.6px)`,
              height: `calc(${pct(1, h)} + 0.6px)`,
              '--pc': color,
            }}
          />
        );
      })}
      {shape.ports.map((p, i) => {
        let state = '';
        if (sockets) {
          const fx = x + p.x + DX[p.d];
          const fy = y + p.y + DY[p.d];
          const inside = fx >= 0 && fy >= 0 && fx < w && fy < h;
          const free = inside && !sockets.L.occ[fy * w + fx];
          state = !inside ? ' off' : free ? (sockets.want.has(p.t) ? ' want' : ' open') : '';
        }
        return <PortBar key={i} p={p} ox={x} oy={y} w={w} h={h} cls={(sockets ? ' socket' : ' plug') + state + cls} />;
      })}
      {def.kind !== 'board' && (
        <div class={'pc-icon' + cls} style={{ left: pct(x + mx + 0.5, w), top: pct(y + my + 0.5, h) }}>
          {def.icon}
        </div>
      )}
    </>
  );
}

function PortBar({ p, ox, oy, w, h, cls }: { p: Port; ox: number; oy: number; w: number; h: number; cls: string }) {
  const T = 0.16; // thickness in cells
  const vertical = p.d === 1 || p.d === 3;
  const cx = ox + p.x;
  const cy = oy + p.y;
  const left = p.d === 1 ? cx + 1 - T / 2 : p.d === 3 ? cx - T / 2 : cx + 0.15;
  const top = p.d === 2 ? cy + 1 - T / 2 : p.d === 0 ? cy - T / 2 : cy + 0.15;
  return (
    <div
      class={'port' + cls}
      style={{
        left: pct(left, w),
        top: pct(top, h),
        width: pct(vertical ? T : 0.7, w),
        height: pct(vertical ? 0.7 : T, h),
        background: PORT_META[p.t].color,
      }}
    />
  );
}

function ActionBar() {
  const s = useGame();
  const hold = ui.bsHold;
  const held = hold ? itemOf(s, hold.uid) : undefined;
  if (hold && held) {
    const def = partDef(held.id);
    const fit = checkFit(s, held.id, hold.x, hold.y, hold.rot);
    const rotate = () => {
      const a = shapeOf(held.id, hold.rot);
      const b = shapeOf(held.id, hold.rot + 1);
      const [ax, ay] = pivotOf(a);
      const [bx, by] = pivotOf(b);
      const { w, h } = benchSize(s);
      setUi({
        bsHold: {
          ...hold,
          rot: (hold.rot + 1) % 4,
          x: Math.max(0, Math.min(w - b.w, hold.x + ax - bx)),
          y: Math.max(0, Math.min(h - b.h, hold.y + ay - by)),
        },
      });
    };
    return (
      <div class="card actions holding">
        <div class="row between tight">
          <span>
            {def.icon} <b>{def.name}</b>
          </span>
          <span class={'small ' + (fit.ok ? 'ok' : 'err')}>{fit.ok ? '✅ Fits' : `❌ ${fit.reason}`}</span>
        </div>
        <div class="muted small">
          Drag on the bench to move it. Plugs:{' '}
          {[...new Set(shapeOf(held.id, 0).ports.map((p) => PORT_META[p.t].name))].join(', ') || 'none'}
        </div>
        <div class="row gap">
          <button class="btn" onClick={rotate}>
            ⟳ Rotate
          </button>
          <button
            class="btn"
            onClick={() => {
              const spot = findSpot(s, held.id, hold.rot, hold.x, hold.y);
              if (spot) setUi({ bsHold: { ...hold, ...spot } });
              else toast('No free spot fits this part. Free some sockets or get a bigger board.');
            }}
          >
            🧲 Snap
          </button>
          <button
            class={'btn primary' + tut(s, 'bs-plug')}
            disabled={!fit.ok}
            onClick={() =>
              act((st) => {
                if (placeItem(st, hold.uid, hold.x, hold.y, hold.rot)) setUi({ bsHold: null, bsSel: 0 });
              })
            }
          >
            ✓ Plug in
          </button>
        </div>
        <button class="btn small ghost" onClick={() => setUi({ bsHold: null })}>
          Put it away
        </button>
      </div>
    );
  }
  const sel = ui.bsSel ? itemOf(s, ui.bsSel) : undefined;
  if (sel && sel.placed) {
    const def = partDef(sel.id);
    const isBoard = def.kind === 'board';
    const others = placed(s).length - 1;
    const cooled = rigStats(s).cooled.get(sel.uid);
    return (
      <div class="card actions">
        <div class="row between tight">
          <span>
            {def.icon} <b>{def.name}</b>
          </span>
          <span class="muted small">{statText(s, def)}</span>
        </div>
        <div class="muted small">
          {def.flavor}
          {cooled ? ` · ❄️ cooled ×${fmt(cooled)}` : ''}
        </div>
        <div class="row gap">
          {!isBoard && (
            <button
              class="btn"
              onClick={() =>
                act((st) => {
                  unplug(st, sel.uid);
                  startHold(st, sel, { x: sel.x, y: sel.y });
                })
              }
            >
              ✋ Move
            </button>
          )}
          <button
            class="btn"
            onClick={() =>
              act((st) => {
                unplug(st, sel.uid);
                setUi({ bsSel: 0 });
              })
            }
          >
            ⏏ {isBoard && others > 0 ? `Unplug all (${others + 1})` : 'Unplug'}
          </button>
        </div>
        {isBoard && others > 0 && <div class="muted small">Unplugging the board unplugs every part on it.</div>}
      </div>
    );
  }
  return <div class="muted small pad">Tap a part on the bench to move or unplug it.</div>;
}

function BenchUpgrade() {
  const s = useGame();
  if (benchMaxed(s)) return null;
  const { w, h } = benchSize(s);
  const next = workbenchSize(s.games.battlestation.bench + 1);
  const cost = benchCost(s);
  return (
    <div class="card bench-upg">
      <div class="card-head">
        <span class="big-icon">🛠️</span>
        <div class="grow">
          <div class="card-title">Bigger workbench</div>
          <div class="muted small">
            {w}×{h} → {next.w}×{next.h}. Bigger boards need room.
          </div>
        </div>
        <BuyButton
          s={s}
          cur="bits"
          cost={cost}
          disabled={s.currencies.bits.lt(cost)}
          onClick={() => act(buyBench)}
          label="Expand"
          tutId="bs-bench"
        />
      </div>
    </div>
  );
}

function statText(s: GameState, def: PartDef): string {
  const p = def.power;
  switch (def.kind) {
    case 'board':
      return `Bus ×${fmt(p)}`;
    case 'cpu':
      return `Compute +${fmt(p)}`;
    case 'ram':
      return `Memory +${fmt(p)}`;
    case 'gpu':
      return `Graphics +${fmt(p)}`;
    case 'storage':
      return `Storage +${fmt(p)}`;
    case 'fpga':
      return `Output ×${fmt(p)}`;
    case 'nic':
      return `Export power +${Math.round(p * 100)}%`;
    case 'cooler':
      return `Touching CPUs/GPUs ×${fmt(coolerMult(s, def))}`;
  }
}

function Supplier() {
  const s = useGame();
  // Free starter parts come one each: list them only while there's a spare to use.
  const avail = PARTS.filter((p) => isUnlocked(s, p) && (p.price > 0 || ownedCount(s, p.id) === 0 || spareOf(s, p.id)));
  const next = nextUnlock(s);
  return (
    <>
      <h2 class="supplier-title">🛒 Supplier</h2>
      {KIND_ORDER.map((k) => {
        const parts = avail.filter((p) => p.kind === k).sort((a, b) => b.price - a.price);
        if (!parts.length) return null;
        return (
          <div key={k} class="supplier-group">
            <div
              class="kind-title"
              style={{
                color: KIND_META[k].color === '#1f6f4a' ? '#4ade80' : KIND_META[k].color,
              }}
            >
              {KIND_META[k].name}
            </div>
            {k === 'board' && <BoardLock />}
            {parts.map((p) => (
              <PartCard key={p.id} p={p} />
            ))}
          </div>
        );
      })}
      {next && (
        <div class="card muted small">
          🔒 Next delivery arrives at {fmt(units(next.unlock))} 💾 earned in total (now {fmt(s.lifetime.bits)}).
        </div>
      )}
      {tierOf(s) < 2 && (
        <div class="card muted small">🔒 Overclocking (fans, coolers and bigger boards) arrives with the villa's third stage.</div>
      )}
    </>
  );
}

/** Above the motherboards while one is plugged in: a rig takes one board, so the old one comes off first. */
function BoardLock() {
  const s = useGame();
  const old = boardItem(s);
  if (!old) return null;
  const od = partDef(old.id);
  const others = placed(s).length - 1;
  return (
    <div class="board-lock small">
      <div>
        🔌 <b>One motherboard per rig.</b> To buy or use another board, unplug your {od.icon} {od.name} first
        {others > 0 ? `: its ${others} part${others === 1 ? '' : 's'} come off with it, ready to plug back in.` : '.'}
      </div>
      <button
        class="btn small"
        onClick={() => {
          setUi({ bsHold: null, bsSel: old.uid });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        ⏏ Show me the old board
      </button>
    </div>
  );
}

function PartCard({ p }: { p: PartDef }) {
  const s = useGame();
  const cost = priceOf(s, p);
  const owned = ownedCount(s, p.id);
  const spare = spareOf(s, p.id);
  const isNew = !s.games.battlestation.seen.includes(p.id);
  // A rig takes one motherboard: a new one can't be bought or used while the old one is plugged in (see BoardLock).
  const boardLocked = p.kind === 'board' && !!boardItem(s);
  return (
    <div class="card part">
      <div class="card-head">
        <ShapeMini shape={shapeOf(p.id, 0)} kind={p.kind} />
        <div class="grow">
          <div class="card-title">
            {p.icon} {p.name} {owned > 0 && <span class="count">×{owned}</span>} {isNew && <span class="chip hot">NEW</span>}
            {spare && <span class="chip">unplugged</span>}
          </div>
          <div
            class="small"
            style={{
              color: KIND_META[p.kind].color === '#1f6f4a' ? '#4ade80' : KIND_META[p.kind].color,
            }}
          >
            {statText(s, p)}
          </div>
          <div class="muted small">{p.flavor}</div>
        </div>
      </div>
      {spare ? (
        <button
          class={'btn wide use-btn' + tut(s, `bs-buy-${p.id}`)}
          disabled={boardLocked || ui.bsHold?.uid === spare.uid}
          onClick={() => {
            startHold(s, spare);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          {boardLocked ? '🔌 Unplug the old board first' : ui.bsHold?.uid === spare.uid ? '✋ In your hand' : '🔧 Use'}
        </button>
      ) : (
        <BuyButton
          s={s}
          wide
          cur="bits"
          cost={cost}
          tutId={`bs-buy-${p.id}`}
          disabled={boardLocked || s.currencies.bits.lt(cost)}
          onClick={() =>
            act((st) => {
              const it = buyPart(st, p.id);
              if (it) {
                startHold(st, it);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            })
          }
          label={boardLocked ? '🔌 Unplug old board first' : 'Buy & place'}
        />
      )}
    </div>
  );
}

/** Small picture of a part's shape and plugs for the supplier list. */
function ShapeMini({ shape, kind }: { shape: Shape; kind: PartKind }) {
  const pad = 0.3;
  const w = shape.w + pad * 2;
  const h = shape.h + pad * 2;
  const size = 11;
  return (
    <div class="shape-mini" style={{ width: `${w * size}px`, height: `${h * size}px` }}>
      {shape.cells.map(([x, y]) => (
        <div
          key={`${x},${y}`}
          class="sm-cell"
          style={{
            left: pct(x + pad, w),
            top: pct(y + pad, h),
            width: pct(1, w),
            height: pct(1, h),
            background: KIND_META[kind].color,
          }}
        />
      ))}
      {shape.ports.map((p, i) => (
        <PortBar key={i} p={{ ...p }} ox={pad} oy={pad} w={w} h={h} cls=" plug" />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- upgrades

function UpgradesTab() {
  const s = useGame();
  const tier = tierOf(s);
  return (
    <>
      {BS_UPGRADES.filter((u) => u.tier <= tier).map((u) => {
        const level = s.games.battlestation.upg[u.id];
        const maxed = level >= u.max;
        const cost = upgradeCost(s, u.id);
        return (
          <div class="card upgrade" key={u.id}>
            <div class="card-head">
              <span class="big-icon">{u.icon}</span>
              <div class="grow">
                <div class="card-title">
                  {u.name}{' '}
                  <span class="count">
                    {level}/{u.max}
                  </span>
                </div>
                <div class="muted small">{u.desc}</div>
              </div>
            </div>
            {maxed ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                cur="bits"
                cost={cost}
                disabled={s.currencies.bits.lt(cost)}
                onClick={() => act((st) => buyUpgrade(st, u.id))}
                label="Upgrade"
              />
            )}
          </div>
        );
      })}
      {tier < 2 && <div class="card muted small">🔒 Thermal Paste arrives with Overclocking (villa stage 3).</div>}
    </>
  );
}

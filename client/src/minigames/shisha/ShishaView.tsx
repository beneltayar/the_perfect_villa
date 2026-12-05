import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { nextMilestone } from '../../content/balance';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { BuyButton, tut, TabDot } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { act, setUi, toast, ui, useGame, type ShishaTab } from '../../ui/store';
import { HookahSvg } from './HookahSvg';
import { SchneiderSvg } from './SchneiderSvg';
import {
  COLORS,
  FACES,
  FLAVORS,
  MATCH_MULT,
  MENU_SIZE,
  ORDER_PATIENCE,
  PIPES,
  QUEUE_PATIENCE,
  SCHNEIDER_SAYS,
  SCHNEIDER_SHARE,
  SHISHA_UPGRADES,
  TIER_NAMES,
  VIP_MULT,
  WAITER_SEC,
  flavorDef,
  type Flavor,
} from './config';
import {
  passLive,
  puffPuffPass,
  buyCoal,
  buyPipe,
  buySeat,
  buyUpgrade,
  buyVip,
  canSit,
  coalCost,
  coalCount,
  coalMult,
  colorHex,
  counter,
  bestTaste,
  customerRate,
  fullBarRate,
  hireWaiter,
  isAvailable,
  isLearned,
  isVipSeat,
  learn,
  learnCost,
  menu,
  nextFlavor,
  nextPipe,
  nextSeat,
  nextVip,
  nextWaiter,
  occupant,
  onBar,
  puffRate,
  schneiderRate,
  queue,
  seat,
  seatColor,
  seatIds,
  serve,
  stayTime,
  tierOf,
  tipRate,
  units,
  upgradeCost,
  upgradeShown,
} from './logic';
import type { Customer } from './state';
import { coalSound, passSound, pickSound, seatSound, serveSound, tipSound, walkoutSound, wrongSound } from './sfx';
import { BoostCard } from '../../ui/BoostCard';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.puffs.color;
const face = (c: Customer) => FACES[c.id % FACES.length];

export function ShishaView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [ShishaTab, string, boolean?][] = [
    ['bar', 'Bar'],
    ['menu', 'Menu', catalogueReady(s, 'shisha')],
    ['schneider', 'Schneider', upgradesReady(s, 'shisha')],
    ['global', 'Global', globalsReady(s, 'shisha')],
  ];
  return (
    <section class="view game shisha" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="shisha">💨 Schneider's Shisha Bar</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'shisha'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> Seat them, then serve their flavour.
        </span>
        <span class="small" style={{ color: COLOR }} title="Puffs per second from everyone smoking right now">
          {fmt(puffRate(s))} 💨/s
        </span>
      </div>
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.shishaTab === id ? ' active' : '') + tut(s, `shisha-tab-${id}`)} onClick={() => setUi({ shishaTab: id })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.shishaTab === 'bar' && <BarTab />}
      {ui.shishaTab === 'menu' && <MenuTab />}
      {ui.shishaTab === 'schneider' && <SchneiderTab />}
      {ui.shishaTab === 'global' && <GlobalTab game="shisha" blurb="Global upgrades affect the whole game, not just the bar." />}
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

// ---------------- the bar ----------------

interface Pop {
  id: number;
  seat: number;
  text: string;
  kind: 'good' | 'bad' | 'tip';
}
let popId = 0;

function BarTab() {
  const s = useGame();
  const b = s.games.shisha;
  const [pops, setPops] = useState<Pop[]>([]);
  const [shake, setShake] = useState<{ seat: number; n: number } | null>(null);
  const [say, setSay] = useState<string | null>(null);

  const pop = (seatId: number, text: string, kind: Pop['kind']) => {
    const p = { id: ++popId, seat: seatId, text, kind };
    setPops((ps) => [...ps.slice(-9), p]);
    setTimeout(() => setPops((ps) => ps.filter((x) => x.id !== p.id)), 1100);
  };

  useEffect(
    () =>
      onBar((e) => {
        if (e.kind === 'tip') {
          const big = e.customer.match || e.customer.color < 0;
          tipSound(big);
          pop(e.seat, `+${fmt(e.amount!)} tip`, 'tip');
          if (big && Math.random() < 0.25) setSay(SCHNEIDER_SAYS[Math.floor(Math.random() * SCHNEIDER_SAYS.length)]);
        } else {
          walkoutSound();
          if (e.seat >= 0) pop(e.seat, '😤 walked out', 'bad');
        }
      }),
    [],
  );

  const pickCustomer = (c: Customer) => {
    wakeAudio();
    pickSound();
    setUi({ shishaPick: ui.shishaPick === c.id ? null : c.id });
  };

  const tapSeat = (seatId: number) => {
    wakeAudio();
    const who = occupant(s, seatId);
    if (!who) {
      const id = ui.shishaPick;
      if (id === null) return;
      const c = b.customers.find((x) => x.id === id);
      if (!c) return;
      if (act((st) => seat(st, id, seatId))) {
        const match = c.color === seatColor(seatId);
        seatSound(match);
        pop(seatId, match ? `Their colour! ×${MATCH_MULT}` : 'Seated', match ? 'good' : 'tip');
        setUi({ shishaPick: null });
      }
      return;
    }
    if (who.phase !== 'order') return;
    const hand = ui.shishaHand;
    if (!hand) {
      wrongSound();
      pop(seatId, `wants ${flavorDef(who.flavor).icon}`, 'bad');
      return;
    }
    const r = act((st) => serve(st, seatId, hand));
    if (r === 'served') {
      serveSound();
      pop(seatId, `${flavorDef(hand).icon} +${fmt(customerRate(s, who))}/s`, 'good');
    } else if (r === 'wrong') {
      wrongSound();
      setShake({ seat: seatId, n: (shake?.n ?? 0) + 1 });
      pop(seatId, `No! ${flavorDef(who.flavor).icon} please`, 'bad');
    }
  };

  const picked = b.customers.find((c) => c.id === ui.shishaPick && c.phase === 'queue');
  const items = counter(s);
  const nextS = nextSeat(s);
  return (
    <>
      <PassCard />
      <div class={'door' + tut(s, 'shisha-door')}>
        <span class="door-label">🚪</span>
        {queue(s).map((c) => (
          <button key={c.id} class={'guest' + (picked?.id === c.id ? ' picked' : '') + (c.color < 0 ? ' vip' : '')} style={{ '--c': colorHex(c.color), '--p': c.t / (QUEUE_PATIENCE * (c.color < 0 ? 0.5 : 1)) }} onClick={() => pickCustomer(c)}>
            <span class="guest-face">{face(c)}</span>
            {c.color < 0 && <span class="guest-crown">👑</span>}
          </button>
        ))}
        {queue(s).length === 0 && <span class="muted small">Nobody waiting…</span>}
      </div>
      <div class="muted small pad">{picked ? `Pick a couch for them. A ${picked.color < 0 ? 'VIP couch' : `${COLORS[picked.color].name.toLowerCase()} couch`} pays ×${picked.color < 0 ? MATCH_MULT * VIP_MULT : MATCH_MULT}.` : 'Tap someone at the door, then a couch.'}</div>
      <div class={'lounge-wrap' + (passLive(s) ? ' passing' : '')}>
        <div class="bar-floor">
          <SchneiderCouch />
          {seatIds(s).map((id) => {
            const c = occupant(s, id);
            const free = !c;
            const fits = free && picked && canSit(picked, id);
            const match = fits && picked!.color === seatColor(id);
            const sh = shake?.seat === id ? shake.n : 0;
            return (
              <button
                key={id}
                data-seat={id}
                class={'couch' + (fits ? ' fits' : '') + (match ? ' match' : '') + (isVipSeat(id) ? ' vip' : '') + (c ? ` ${c.phase}` : ' empty')}
                style={{ '--c': colorHex(seatColor(id)) }}
                onClick={() => tapSeat(id)}
              >
                <span class="couch-back" />
                {isVipSeat(id) && <span class="couch-vip">VIP</span>}
                {c ? (
                  <span class={'sitter' + (sh ? ' shake' : '')} key={sh}>
                    <span class="sitter-face">{c.phase === 'smoke' ? '😌' : face(c)}</span>
                    {c.phase === 'order' && <span class="order-bubble">{flavorDef(c.flavor).icon}</span>}
                    {c.phase === 'smoke' && <HookahSvg pipe={b.pipe} smoking cls="sitter-hookah" />}
                  </span>
                ) : (
                  <span class="couch-free">{match ? `×${picked!.color < 0 ? MATCH_MULT * VIP_MULT : MATCH_MULT}` : fits ? 'sit' : ''}</span>
                )}
                {c && (
                  <span class="couch-bar">
                    <i
                      class={c.phase === 'order' && c.t < 8 ? 'low' : ''}
                      style={{ width: `${Math.max(0, Math.min(1, c.phase === 'smoke' ? c.t / stayTime(s) : c.t / (ORDER_PATIENCE * (c.color < 0 ? 0.5 : 1)))) * 100}%` }}
                    />
                  </span>
                )}
                {c?.match && <span class="couch-match">♥</span>}
              </button>
            );
          })}
        </div>
        {pops.map((p) => (
          <SeatPop key={p.id} p={p} />
        ))}
      </div>
      <div class="counter">
        {items.map((f) => (
          <button key={f.id} class={'flavor-btn' + (ui.shishaHand === f.id ? ' active' : '')} onClick={() => setUi({ shishaHand: ui.shishaHand === f.id ? null : f.id })} title={f.name}>
            <HookahSvg pipe={b.pipe} />
            <span class="flavor-icon">{f.icon}</span>
          </button>
        ))}
      </div>
      <div class="muted small pad">
        {ui.shishaHand ? (
          <>
            In your hand: <b>{flavorDef(ui.shishaHand).icon} {flavorDef(ui.shishaHand).name}</b>. Tap a customer asking for it.
          </>
        ) : (
          'Pick a flavour at the counter, then tap a customer who wants it.'
        )}
      </div>
      {b.waiters > 0 && (
        <div class="card small row between tight">
          <span>
            {'🤵'.repeat(b.waiters)} {b.waiters} waiter{b.waiters > 1 ? 's' : ''} seat and serve every {WAITER_SEC}s each.
          </span>
        </div>
      )}
      {say && (
        <div class="card small schneider-says" key={say} onAnimationEnd={() => setSay(null)}>
          <SchneiderSvg cls="says-face" /> Schneider: “{say}”
        </div>
      )}
      {nextS && tierOf(s) >= nextS.tier && (
        <BuyButton
          s={s}
          wide
          tutId="shisha-seat"
          cur="puffs"
          cost={nextS.cost}
          disabled={s.currencies.puffs.lt(nextS.cost)}
          onClick={() => act((st) => buySeat(st))}
          label={`🛋️ Add a ${COLORS[b.seats % COLORS.length].name.toLowerCase()} couch`}
        />
      )}
      <CoalCard />
      <div class="muted small pad">
        Served {b.served} · walked out {b.lost}
      </div>
    </>
  );
}

function PassCard() {
  const s = useGame();
  return (
    <BoostCard
      cls="pass-card"
      boost={s.games.shisha.pass}
      fire={puffPuffPass}
      sound={passSound}
      name="Puff Puff Pass"
      art={<SchneiderSvg puff cls="pass-face" />}
      idle="Schneider passes the hookah round: puffs ×2 and nobody walks out, for 30s."
      live="The hookah's going round! Puffs ×2, and everyone waits happily."
      button="💨 Pass it on"
      liveButton="💨"
      burst="PUFF PUFF PASS!"
    />
  );
}

function SchneiderCouch() {
  const s = useGame();
  const best = bestTaste(s);
  return (
    <div class="schneider-couch">
      <span class="couch-back" />
      <SchneiderSvg puff cls="couch-face" />
      <div class="schneider-info">
        <b>Schneider</b>
        <span class="small">
          smoking {best.icon} {best.name}
        </span>
        <span class="small schneider-rate">+{fmt(schneiderRate(s))} 💨/s</span>
      </div>
      <HookahSvg pipe={s.games.shisha.pipe} smoking cls="big-hookah" />
    </div>
  );
}

function SeatPop({ p }: { p: Pop }) {
  const el = document.querySelector<HTMLElement>(`[data-seat="${p.seat}"]`);
  const wrap = el?.parentElement?.parentElement;
  if (!el || !wrap) return null;
  const r = el.getBoundingClientRect();
  const w = wrap.getBoundingClientRect();
  return (
    <div class={'seat-pop ' + p.kind} style={{ left: `${r.left - w.left + r.width / 2}px`, top: `${r.top - w.top + r.height * 0.3}px` }}>
      {p.text}
    </div>
  );
}

function CoalCard() {
  const s = useGame();
  const b = s.games.shisha;
  const n = coalCount(s);
  const cost = coalCost(s, n);
  const next = nextMilestone(b.coal);
  return (
    <div class="card coal-card">
      <div class="card-head">
        <span class="big-icon">🔥</span>
        <div class="grow">
          <div class="card-title">
            Premium Coals <span class="chip">every customer ×{fmt(coalMult(b.coal))}</span>
          </div>
          <div class="muted small">
            +10% per bag{next ? `, ×2 at ${next}` : ''}. Level {b.coal}.
          </div>
        </div>
      </div>
      <div class="row gap">
        <BuyAmtToggle />
        <div class="grow">
          <BuyButton
            s={s}
            wide
            tutId="shisha-coal"
            cur="puffs"
            cost={cost}
            disabled={s.currencies.puffs.lt(cost)}
            onClick={() => {
              wakeAudio();
              if (act((st) => buyCoal(st))) coalSound();
            }}
            label={`🔥 Buy coals ×${n}`}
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
          class={'seg-btn' + (s.games.shisha.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.shisha.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

// ---------------- the menu ----------------

function MenuTab() {
  const s = useGame();
  const b = s.games.shisha;
  const tier = tierOf(s);
  const pipe = PIPES[b.pipe];
  const np = nextPipe(s);
  const open = FLAVORS.filter((f) => !isLearned(s, f.id) && isAvailable(s, f));
  const known = FLAVORS.filter((f) => isLearned(s, f.id));
  const onMenu = menu(s).map((f) => f.id);
  const next = nextFlavor(s);
  return (
    <>
      <div class="section-title">Shisha type</div>
      <div class="card lesson">
        <div class="pipe-thumb">
          <HookahSvg pipe={b.pipe} smoking />
        </div>
        <div class="grow">
          <div class="card-title">
            {pipe.name} <span class="chip">×{fmt(pipe.mult)}</span>
          </div>
          {np ? (
            tier >= np.tier ? (
              <BuyButton
                s={s}
                wide
                tutId="shisha-pipe"
                cur="puffs"
                cost={np.cost}
                disabled={s.currencies.puffs.lt(np.cost)}
                onClick={() =>
                  act((st) => {
                    if (buyPipe(st)) toast(`💨 New pipes: ${PIPES[np.i].name}! Every customer pays ×${PIPES[np.i].mult}.`);
                  })
                }
                label={`Upgrade to ${PIPES[np.i].name} (×${fmt(PIPES[np.i].mult)})`}
              />
            ) : (
              <div class="muted small">🔒 Fancier pipes with the villa's terrace (stage 7).</div>
            )
          ) : (
            <div class="muted small">The finest pipes money can buy.</div>
          )}
        </div>
      </div>
      <div class="section-title">Tastes</div>
      <div class="muted small pad">
        Customers order from your {MENU_SIZE[Math.max(1, tier)] ?? 3} newest flavours, and every pipe in the bar is worth your best one. Each new
        taste is worth ×100 more, and Schneider smokes it on his big couch.
      </div>
      {open.map((f) => (
        <FlavorCard key={f.id} f={f} />
      ))}
      {next && (
        <div class="card muted small">
          🔒 Next flavour at {fmt(units(next.unlock))} 💨 earned in total (now {fmt(s.lifetime.puffs)}).
        </div>
      )}
      {tier < 2 && <div class="card muted small">🔒 Exotic blends for VIP Nights (the villa's terrace, stage 7).</div>}
      {[...known].reverse().map((f) => (
        <div class="card row tight" key={f.id}>
          <span class="flavor-big">{f.icon}</span>
          <div class="grow">
            <b>{f.name}</b> <span class="chip">×{fmt(f.value)}</span>
            <div class="muted small">{onMenu.includes(f.id) ? 'On the menu' : 'Retired: customers want the newer flavours'}</div>
          </div>
        </div>
      ))}
    </>
  );
}

function FlavorCard({ f }: { f: Flavor }) {
  const s = useGame();
  const cost = learnCost(f);
  return (
    <div class="card row tight">
      <span class="flavor-big">{f.icon}</span>
      <div class="grow">
        <div class="card-title">
          {f.name} <span class="chip">×{fmt(f.value)}</span>
        </div>
        <div class="muted small">{f.flavor}</div>
        <BuyButton
          s={s}
          wide
          tutId={`shisha-learn-${f.id}`}
          cur="puffs"
          cost={cost}
          disabled={s.currencies.puffs.lt(cost)}
          onClick={() =>
            act((st) => {
              if (learn(st, f.id)) {
                toast(`${f.icon} ${f.name} is on the menu!`);
                setUi({ shishaHand: f.id });
              }
            })
          }
          label="Add to the menu"
        />
      </div>
    </div>
  );
}

// ---------------- Schneider ----------------

function SchneiderTab() {
  const s = useGame();
  const b = s.games.shisha;
  const tier = tierOf(s);
  const seatNext = nextSeat(s);
  const vip = nextVip(s);
  const waiter = nextWaiter(s);
  const locked = SHISHA_UPGRADES.filter((u) => u.tier <= tier && !upgradeShown(s, u.id));
  return (
    <>
      <div class="card">
        <div class="card-head">
          <SchneiderSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Schneider</div>
            <div class="muted small">
              Bald, bearded, knows every regular by name. He smokes your best taste with every guest and keeps {Math.round(SCHNEIDER_SHARE * 100)}% of what
              they bring in. Customers stay {Math.round(stayTime(s))}s and tip {Math.round(tipRate(s) * 100)}%.
            </div>
          </div>
        </div>
      </div>
      <ShopCard icon="🛋️" title={`Couches (${b.seats})`} desc="More couches, more customers at once. Colours take turns.">
        {seatNext && tier >= seatNext.tier ? (
          <BuyButton s={s} wide cur="puffs" cost={seatNext.cost} disabled={s.currencies.puffs.lt(seatNext.cost)} onClick={() => act((st) => buySeat(st))} label={`Add a ${COLORS[b.seats % COLORS.length].name.toLowerCase()} couch`} />
        ) : seatNext ? (
          <div class="muted small">🔒 More room on the terrace (stage 7).</div>
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      {tier >= 2 && (
        <ShopCard icon="👑" title={`VIP couches (${b.vipSeats})`} desc={`Gold couches for VIPs only. VIPs pay ×${VIP_MULT * MATCH_MULT}, but they're twice as impatient.`}>
          {vip ? (
            <BuyButton s={s} wide cur="puffs" cost={vip} disabled={s.currencies.puffs.lt(vip)} onClick={() => act((st) => buyVip(st))} label="Add a VIP couch" />
          ) : (
            <div class="maxed">MAX</div>
          )}
        </ShopCard>
      )}
      <ShopCard icon="🤵" title={`Waiters (${b.waiters})`} desc={`Each one seats or serves someone every ${WAITER_SEC}s, even while you're away. They pick matching colours.`}>
        {waiter && tier >= waiter.tier ? (
          <BuyButton
            s={s}
            wide
            tutId="shisha-waiter"
            cur="puffs"
            cost={waiter.cost}
            disabled={s.currencies.puffs.lt(waiter.cost)}
            onClick={() =>
              act((st) => {
                if (hireWaiter(st)) toast('🤵 New waiter hired! They seat and serve on their own.');
              })
            }
            label="Hire a waiter"
          />
        ) : waiter ? (
          <div class="muted small">🔒 More staff for VIP Nights (stage 7).</div>
        ) : (
          <div class="maxed">MAX</div>
        )}
      </ShopCard>
      {SHISHA_UPGRADES.filter((u) => upgradeShown(s, u.id)).map((u) => {
        const level = b.upg[u.id];
        const cost = upgradeCost(u.id, level);
        return (
          <ShopCard key={u.id} icon={u.icon} title={`${u.name} ${level}/${u.max}`} desc={u.desc}>
            {level >= u.max ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton s={s} wide tutId={`shisha-upg-${u.id}`} cur="puffs" cost={cost} disabled={s.currencies.puffs.lt(cost)} onClick={() => act((st) => buyUpgrade(st, u.id))} label="Upgrade" />
            )}
          </ShopCard>
        );
      })}
      {locked.map((u) => (
        <div class="card muted small" key={u.id}>
          🔒 {u.icon} {u.name} at {fmt(units(u.unlock))} 💨 earned in total.
        </div>
      ))}
      <div class="muted small pad">Full bar of happy customers on your best flavour: ≈ {fmt(fullBarRate(s))} 💨/s.</div>
    </>
  );
}

function ShopCard({ icon, title, desc, children }: { icon: string; title: string; desc: string; children: ComponentChildren }) {
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{icon}</span>
        <div class="grow">
          <div class="card-title">{title}</div>
          <div class="muted small">{desc}</div>
        </div>
      </div>
      {children}
    </div>
  );
}

import { CURRENCIES } from '../../content/roster';
import { fmt, fmtDuration } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { Bar, BuyButton, tut, TabDot } from '../../ui/common';
import { GlobalTab } from '../../ui/GlobalTab';
import { globalsReady, upgradesReady } from '../../ui/shopDots';
import { act, setUi, ui, useGame, type OtakuTab } from '../../ui/store';
import { CATS, HYPE, TIER_NAMES, UPGRADES, type CatDef } from './config';
import {
  buyCount,
  buyShelf,
  buyUpgrade,
  canPreorder,
  capacity,
  isCatAvailable,
  isHyped,
  milestoneMult,
  nextMilestone,
  preorder,
  preorderCost,
  restock,
  restockDelay,
  revenuePerSec,
  shelfCost,
  tierOf,
  upgradeCost,
} from './logic';
import { IftachSvg } from './IftachSvg';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.sakura.color;

export function OtakuView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [OtakuTab, string, boolean?][] = [
    ['shelves', 'Shelves'],
    ['upgrades', 'Upgrades', upgradesReady(s, 'otaku')],
    ['global', 'Global', globalsReady(s, 'otaku')],
  ];
  return (
    <section class="view game" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="otaku">🌸 Iftach's Otaku Shop</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'otaku'))}
        </div>
      </div>
      {tier >= 2 && <HypeBanner />}
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button
            key={id}
            class={'tab' + (ui.otakuTab === id ? ' active' : '') + tut(s, `tab-${id}`)}
            onClick={() => setUi({ otakuTab: id })}
          >
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.otakuTab === 'shelves' && <ShelvesTab />}
      {ui.otakuTab === 'upgrades' && <UpgradesTab />}
      {ui.otakuTab === 'global' && <GlobalTab game="otaku" blurb="Global upgrades affect the whole game, not just this shop." />}
    </section>
  );
}

function HypeBanner() {
  const s = useGame();
  const h = s.games.otaku.hype;
  const cat = CATS.find((c) => c.id === h.cat)!;
  if (h.phase === 'calm') {
    return <div class="hype calm small muted">📺 Next anime season drops in {fmtDuration(h.t)}…</div>;
  }
  const announce = h.phase === 'announce';
  return (
    <div class={'hype ' + h.phase}>
      <div>
        {announce ? '📣 Incoming hype: ' : '🔥 HYPE: '}
        <b>
          {cat.icon} {cat.name}
        </b>{' '}
        {announce ? `in ${Math.ceil(h.t)}s` : `×${HYPE.rateMult + s.games.otaku.upg.forecast} demand, ×${HYPE.priceMult} price for ${Math.ceil(h.t)}s`}
      </div>
      {canPreorder(s) && (
        <BuyButton
          s={s}
          cur="sakura"
          cost={preorderCost(s)}
          disabled={s.currencies.sakura.lt(preorderCost(s))}
          onClick={() => act(preorder)}
          label={`Preorder ×${HYPE.preorderCapMult} stock`}
        />
      )}
      {h.preordered && <div class="small">✅ Preordered</div>}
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
          class={'seg-btn' + (s.games.otaku.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.otaku.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

function ShelvesTab() {
  const s = useGame();
  const visible = CATS.filter((c) => s.games.otaku.shelves[c.id].owned > 0 || isCatAvailable(s, c.id));
  return (
    <>
      <ShopCounter />
      <div class="row between">
        <span class="muted small">Restock shelves as soon as they empty.</span>
        <BuyAmtToggle />
      </div>
      {visible.map((c) => (s.games.otaku.shelves[c.id].owned > 0 ? <ShelfCard key={c.id} cat={c} /> : <LockedShelf key={c.id} cat={c} />))}
    </>
  );
}

const IFTACH_SAYS = [
  'Irasshaimase! Welcome in!',
  'Volume 1 is the gateway drug.',
  "No, it's not a body pillow. It's a collectible.",
  'Every figure is a limited edition if you squint.',
  'Subs or dubs? Wrong answer gets you a coupon.',
  'I read the manga before it was cool.',
  'Shelf space is my love language.',
];

/** What Iftach says from behind the counter: urgent things first, otherwise a quip that changes every few seconds. */
function iftachSays(s: ReturnType<typeof useGame>): string {
  const o = s.games.otaku;
  const empty = CATS.find((c) => o.shelves[c.id].owned > 0 && o.shelves[c.id].stock <= 0);
  if (empty) return `The ${empty.name.toLowerCase()} shelf is empty! Restock before they riot!`;
  const hot = CATS.find((c) => c.id === o.hype.cat)!;
  if (o.hype.phase === 'active') return `${hot.name} are flying off the shelves! ${hot.icon}`;
  if (o.hype.phase === 'announce') return `New season coming. Stock up on ${hot.name.toLowerCase()}!`;
  return IFTACH_SAYS[Math.floor(Date.now() / 9000) % IFTACH_SAYS.length];
}

function ShopCounter() {
  const s = useGame();
  return (
    <div class="otaku-counter">
      <div class="noren">
        {['漫', '画', '屋'].map((k) => (
          <span key={k}>{k}</span>
        ))}
      </div>
      <IftachSvg body cls="counter-iftach" />
      <div class="counter-top">
        <span class="register">🧾</span>
        <span class="figure">🎎</span>
      </div>
      <div class="iftach-bubble">
        <b>Iftach</b>
        <span>{iftachSays(s)}</span>
      </div>
    </div>
  );
}

function ShelfCard({ cat }: { cat: CatDef }) {
  const s = useGame();
  const sh = s.games.otaku.shelves[cat.id];
  const cap = capacity(s, cat.id);
  const empty = sh.stock <= 0;
  const hyped = isHyped(s, cat.id);
  const n = buyCount(s, cat.id);
  const cost = shelfCost(s, cat.id, n);
  const next = nextMilestone(sh.owned);
  const delay = restockDelay(s);
  const status = empty
    ? Number.isFinite(delay)
      ? `Empty · part-timer restocks in ${Math.ceil(delay - sh.timer)}s`
      : 'Empty: customers are leaving!'
    : `${Math.ceil(sh.stock)} / ${Math.round(cap)} in stock`;
  return (
    <div class={'card shelf' + (empty ? ' empty' : '') + (hyped ? ' hyped' : '')}>
      <div class="card-head">
        <span class="big-icon">{cat.icon}</span>
        <div class="grow">
          <div class="card-title">
            {cat.name} <span class="count">×{sh.owned}</span>
            {milestoneMult(sh.owned) > 1 && <span class="chip">×{milestoneMult(sh.owned)}</span>}
            {hyped && <span class="chip hot">🔥 hype</span>}
          </div>
          <div class="muted small">
            {fmt(revenuePerSec(s, cat.id))} 🌸/s{next ? ` · ×2 at ${next} shelves` : ''}
          </div>
        </div>
      </div>
      <Bar pct={sh.stock / cap} color={empty ? 'var(--danger)' : COLOR} pulse={empty} />
      <div class="muted small status">{status}</div>
      <div class="row gap">
        <button
          class={'btn restock' + (empty ? ' urgent' : '') + tut(s, `restock-${cat.id}`)}
          disabled={sh.stock >= cap}
          onClick={() => act((st) => restock(st, cat.id))}
        >
          📦 Restock
        </button>
        <BuyButton
          s={s}
          tutId={`buy-${cat.id}`}
          cur="sakura"
          cost={cost}
          disabled={s.currencies.sakura.lt(cost)}
          onClick={() => act((st) => buyShelf(st, cat.id))}
          label={`+${n} shelf${n > 1 ? 's' : ''}`}
        />
      </div>
    </div>
  );
}

function LockedShelf({ cat }: { cat: CatDef }) {
  const s = useGame();
  const cost = shelfCost(s, cat.id, 1);
  return (
    <div class="card shelf locked">
      <div class="card-head">
        <span class="big-icon">{cat.icon}</span>
        <div class="grow">
          <div class="card-title">{cat.name}</div>
          <div class="muted small">A new category. Sells for {fmt(cat.price)} 🌸 each.</div>
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        tutId={`buy-${cat.id}`}
        cur="sakura"
        cost={cost}
        disabled={s.currencies.sakura.lt(cost)}
        onClick={() => act((st) => buyShelf(st, cat.id, 1))}
        label={`Open ${cat.name}`}
      />
    </div>
  );
}

function UpgradesTab() {
  const s = useGame();
  const tier = tierOf(s);
  return (
    <>
      {UPGRADES.filter((u) => u.tier <= tier).map((u) => {
        const level = s.games.otaku.upg[u.id];
        const maxed = level >= u.max;
        const cost = upgradeCost(u.id, level);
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
                tutId={`upg-${u.id}`}
                cur="sakura"
                cost={cost}
                disabled={s.currencies.sakura.lt(cost)}
                onClick={() => act((st) => buyUpgrade(st, u.id))}
                label="Upgrade"
              />
            )}
          </div>
        );
      })}
      {tier < 2 && <div class="card muted small">🔒 More upgrades unlock with the villa's first stage.</div>}
    </>
  );
}

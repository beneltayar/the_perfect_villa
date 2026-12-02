import { CURRENCIES } from '../../content/roster';
import { fmt, fmtDuration } from '../../engine/format';
import { buyGlobal, globalCostOf, globalLevel, globalsFor, isMaxed } from '../../engine/globals';
import { incomeMult } from '../../engine/multipliers';
import { Bar, BuyButton, tut } from '../../ui/common';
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

const COLOR = CURRENCIES.sakura.color;

export function OtakuView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [OtakuTab, string][] = [
    ['shelves', 'Shelves'],
    ['upgrades', 'Upgrades'],
    ['global', 'Global'],
  ];
  return (
    <section class="view game" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <div class="game-title">🌸 Iftach's Otaku Shop</div>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'otaku'))}
        </div>
      </div>
      {tier >= 2 && <HypeBanner />}
      <div class="tabs">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            class={'tab' + (ui.otakuTab === id ? ' active' : '') + tut(s, `tab-${id}`)}
            onClick={() => setUi({ otakuTab: id })}
          >
            {label}
          </button>
        ))}
      </div>
      {ui.otakuTab === 'shelves' && <ShelvesTab />}
      {ui.otakuTab === 'upgrades' && <UpgradesTab />}
      {ui.otakuTab === 'global' && <GlobalTab />}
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
      <div class="row between">
        <span class="muted small">Restock shelves as soon as they empty.</span>
        <BuyAmtToggle />
      </div>
      {visible.map((c) => (s.games.otaku.shelves[c.id].owned > 0 ? <ShelfCard key={c.id} cat={c} /> : <LockedShelf key={c.id} cat={c} />))}
    </>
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

function GlobalTab() {
  const s = useGame();
  return (
    <>
      <div class="muted small pad">Global upgrades affect the whole game, not just this shop.</div>
      {globalsFor(s, 'otaku').map((g) => {
        const level = globalLevel(s, g.id);
        const maxed = isMaxed(s, g);
        const cost = globalCostOf(g, level, s);
        return (
          <div class="card upgrade global" key={g.id}>
            <div class="card-head">
              <span class="big-icon">{g.icon}</span>
              <div class="grow">
                <div class="card-title">
                  {g.name}{' '}
                  <span class="count">
                    Lv {level}
                    {g.maxLevel ? `/${g.maxLevel}` : ''}
                  </span>
                </div>
                <div class="muted small">{g.desc}</div>
              </div>
            </div>
            {maxed ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                cur={g.currency}
                cost={cost}
                disabled={s.currencies[g.currency].lt(cost)}
                onClick={() => act((st) => buyGlobal(st, g.id))}
                label="Buy"
              />
            )}
          </div>
        );
      })}
    </>
  );
}

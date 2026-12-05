import { CURRENCIES } from '../../content/roster';
import { fmt, fmtDuration } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { Bar, BuyButton, tut, TabDot } from '../../ui/common';
import { GlobalTab } from '../../ui/GlobalTab';
import { globalsReady, upgradesReady } from '../../ui/shopDots';
import { act, setUi, ui, useGame, type CasinoTab } from '../../ui/store';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { BETS, CASINO_UPGRADES, CIGARS, GENS, TIER_NAMES, type GenDef } from './config';
import {
  betAmount,
  buyCount,
  buyGen,
  buyUpgrade,
  canDeal,
  canDouble,
  cardRank,
  cigarCost,
  cigarDuration,
  cigarMult,
  deal,
  double,
  genBaseRate,
  genCost,
  handValue,
  hit,
  isGenAvailable,
  lightCigar,
  liveIncome,
  stand,
  streakMax,
  streakMult,
  tierOf,
  upgradeCost,
} from './logic';
import { SkuchiSvg } from './SkuchiSvg';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.chips.color;

export function CasinoView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [CasinoTab, string, boolean?][] = [
    ['floor', 'Floor'],
    ['upgrades', 'Upgrades', upgradesReady(s, 'casino')],
    ['global', 'Global', globalsReady(s, 'casino')],
  ];
  return (
    <section class="view game" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="casino">🎰 Skuchi's Smoke & Chips</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'casino'))}
        </div>
      </div>
      <StreakMeter />
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.casinoTab === id ? ' active' : '')} onClick={() => setUi({ casinoTab: id })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.casinoTab === 'floor' && <FloorTab />}
      {ui.casinoTab === 'upgrades' && <UpgradesTab />}
      {ui.casinoTab === 'global' && <GlobalTab game="casino" blurb="Global upgrades affect the whole game, not just the casino." />}
    </section>
  );
}

function StreakMeter() {
  const s = useGame();
  const c = s.games.casino;
  const hot = c.streak > 0.66;
  return (
    <div class={'card streak' + (hot ? ' hot' : '')}>
      <div class="row between tight">
        <span>
          {c.streak > 0.01 ? '🔥' : '🧊'} Hot Streak <b>×{streakMult(s).toFixed(2)}</b>
          <span class="muted small"> / ×{(1 + streakMax(s)).toFixed(0)}</span>
        </span>
        <span class="small" style={{ color: COLOR }}>
          {fmt(liveIncome(s))} 🎲/s
        </span>
      </div>
      <Bar pct={c.streak} color={hot ? '#ff6a3d' : COLOR} />
    </div>
  );
}

function FloorTab() {
  const s = useGame();
  const visible = GENS.filter((g) => s.games.casino.gens[g.id] > 0 || isGenAvailable(s, g.id));
  return (
    <>
      <BlackjackTable />
      {tierOf(s) >= 2 && <SmokeLounge />}
      <div class="row between">
        <span class="muted small">The house takes its cut.</span>
        <BuyAmtToggle />
      </div>
      {visible.map((g) => (
        <GenCard key={g.id} gen={g} />
      ))}
    </>
  );
}

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function Card({ c, hidden }: { c: number; hidden?: boolean }) {
  if (hidden) return <span class="pcard back">🂠</span>;
  const suit = c % 4;
  return (
    <span class={'pcard' + (suit === 1 || suit === 2 ? ' red' : '')}>
      {RANKS[cardRank(c)]}
      {SUITS[suit]}
    </span>
  );
}

const RESULT_TEXT: Record<string, string> = {
  win: 'You win!',
  blackjack: 'Blackjack!',
  push: 'Push. Bet returned.',
  lose: 'House wins.',
  bust: 'Bust!',
};

const SKUCHI_IDLE = [
  'Place your bets, place your bets!',
  "The house always wins. I'm the house.",
  'Feeling lucky? I can tell.',
  'Cards are fresh, smoke is thick.',
  'One more hand never hurt anyone.',
];

const SKUCHI_RESULT: Record<string, string> = {
  win: 'Nice hand. Don’t get used to it.',
  blackjack: 'Blackjack?! Who taught you that?',
  push: 'A tie. Boring, but fair.',
  lose: 'Thanks for the chips, my friend!',
  bust: 'Bust! Greedy, greedy.',
};

/** What Skuchi says at the table: he reacts to the hand, and makes small talk between hands. */
function skuchiSays(s: ReturnType<typeof useGame>): string {
  const h = s.games.casino.hand;
  if (h.phase === 'player') return 'Hit or stand? Take your time… but not too much.';
  if (h.phase === 'done') return SKUCHI_RESULT[h.result] ?? 'Again?';
  return SKUCHI_IDLE[Math.floor(Date.now() / 9000) % SKUCHI_IDLE.length];
}

function BlackjackTable() {
  const s = useGame();
  const h = s.games.casino.hand;
  const playing = h.phase === 'player';
  const bet = betAmount(s);
  return (
    <div class="card table">
      <div class="dealer-bar">
        <SkuchiSvg dealer cls="dealer-skuchi" />
        <div class="skuchi-bubble">
          <b>Skuchi</b>
          <span>{skuchiSays(s)}</span>
        </div>
      </div>
      <div class="table-felt">
        <div class="hand-row">
          <span class="hand-label">Dealer {h.phase === 'done' ? handValue(h.dealer).total : ''}</span>
          <span class="cards">
            {h.dealer.length ? h.dealer.map((c, i) => <Card key={i} c={c} hidden={playing && i === 1} />) : <span class="muted small">—</span>}
          </span>
        </div>
        <div class="hand-row">
          <span class="hand-label">You {h.player.length ? handValue(h.player).total : ''}</span>
          <span class="cards">
            {h.player.length ? h.player.map((c, i) => <Card key={i} c={c} />) : <span class="muted small">—</span>}
          </span>
        </div>
        <div class={'hand-result ' + h.result}>
          {h.phase === 'done' && (
            <>
              {RESULT_TEXT[h.result]}{' '}
              {h.payout.gt(h.bet) && <b>+{fmt(h.payout.sub(h.bet))} 🎲</b>}
              {h.result === 'lose' || h.result === 'bust' ? <span>−{fmt(h.bet)} 🎲</span> : null}
            </>
          )}
          {playing && <span class="muted">Bet {fmt(h.bet)} 🎲{h.doubled ? ' (doubled)' : ''}</span>}
          {h.phase === 'idle' && <span class="muted">Finish a hand to heat up your streak.</span>}
        </div>
      </div>
      <div class="bj-controls">
      {playing ? (
        <div class="row gap bj-actions">
          <button class="btn" onClick={() => act(hit)}>
            Hit
          </button>
          <button class="btn" onClick={() => act(stand)}>
            Stand
          </button>
          <button class="btn" disabled={!canDouble(s)} onClick={() => act(double)}>
            Double
          </button>
        </div>
      ) : (
        <>
          <div class="seg bets">
            {BETS.map((b, i) => (
              <button
                key={b.name}
                class={'seg-btn' + (s.games.casino.betIdx === i ? ' active' : '')}
                onClick={() =>
                  act((st) => {
                    st.games.casino.betIdx = i;
                  })
                }
              >
                {b.name} <span class="muted">+{Math.round(b.heat * 100)}%🔥</span>
              </button>
            ))}
          </div>
          <button class={'btn primary wide deal' + tut(s, 'bj-deal')} disabled={!canDeal(s)} onClick={() => act(deal)}>
            Deal · bet {fmt(bet)} 🎲
          </button>
        </>
      )}
      </div>
    </div>
  );
}

function SmokeLounge() {
  const s = useGame();
  const cg = s.games.casino.cigar;
  const lit = cg.id !== null && cg.t > 0;
  const def = CIGARS.find((c) => c.id === cg.id);
  return (
    <div class={'card lounge' + (lit ? '' : ' out')}>
      <div class="card-title">💨 Smoke Lounge</div>
      <div class="muted small">
        {lit && def
          ? `${def.icon} ${def.name} burning: casino income ×${cigarMult(s)} for ${fmtDuration(cg.t)}`
          : 'Your cigar is out. Light one up for a casino income boost.'}
      </div>
      {lit && def && <Bar pct={cg.t / cigarDuration(s, def.id)} color="#c98b5a" />}
      <div class="row gap">
        {CIGARS.map((c) => {
          const cost = cigarCost(s, c.id);
          const free = cost.lte(0);
          return (
            <BuyButton
              key={c.id}
              s={s}
              cur="chips"
              cost={cost}
              disabled={!free && s.currencies.chips.lt(cost)}
              onClick={() => act((st) => lightCigar(st, c.id))}
              label={`${c.icon} ${c.name} ×${c.mult + 0.5 * s.games.casino.upg.humidor} · ${fmtDuration(cigarDuration(s, c.id))}`}
            />
          );
        })}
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
          class={'seg-btn' + (s.games.casino.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.casino.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

function GenCard({ gen }: { gen: GenDef }) {
  const s = useGame();
  const owned = s.games.casino.gens[gen.id];
  const n = owned > 0 ? buyCount(s, gen.id) : 1;
  const cost = genCost(s, gen.id, n);
  const next = nextMilestone(owned);
  return (
    <div class={'card gen' + (owned ? '' : ' locked')}>
      <div class="card-head">
        <span class="big-icon">{gen.icon}</span>
        <div class="grow">
          <div class="card-title">
            {gen.name} {owned > 0 && <span class="count">×{owned}</span>}
            {milestoneMult(owned) > 1 && <span class="chip">×{milestoneMult(owned)}</span>}
          </div>
          <div class="muted small">
            {owned > 0
              ? `${fmt(genBaseRate(s, gen.id))} 🎲/s base${next ? ` · ×2 at ${next}` : ''}`
              : `Earns ${fmt(gen.output)} 🎲/s each, before boosts.`}
          </div>
        </div>
        <BuyButton
          s={s}
          tutId={`buy-${gen.id}`}
          cur="chips"
          cost={cost}
          disabled={s.currencies.chips.lt(cost)}
          onClick={() => act((st) => buyGen(st, gen.id, owned > 0 ? undefined : 1))}
          label={owned > 0 ? `+${n}` : 'Open'}
        />
      </div>
    </div>
  );
}

function UpgradesTab() {
  const s = useGame();
  const tier = tierOf(s);
  return (
    <>
      {CASINO_UPGRADES.filter((u) => u.tier <= tier).map((u) => {
        const level = s.games.casino.upg[u.id];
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
                cur="chips"
                cost={cost}
                disabled={s.currencies.chips.lt(cost)}
                onClick={() => act((st) => buyUpgrade(st, u.id))}
                label="Upgrade"
              />
            )}
          </div>
        );
      })}
      {tier < 2 && <div class="card muted small">🔒 The Smoke Lounge opens with the villa's second stage.</div>}
    </>
  );
}

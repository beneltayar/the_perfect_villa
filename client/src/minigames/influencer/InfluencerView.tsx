import { CURRENCIES } from '../../content/roster';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { fmt, fmtDuration } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { Bar, BuyButton, tut, TabDot } from '../../ui/common';
import { act, setUi, toast, ui, useGame, type InflTab } from '../../ui/store';
import { CELEBS, IRIT_UPGRADES, LIVE, NICHES, TIER_NAMES, TREND, celebDef, type CelebDef } from './config';
import {
  bestLineup,
  buyCount,
  buySeat,
  buyUpgrade,
  canGoLive,
  celebRate,
  collabMult,
  followersRate,
  goLive,
  isAvailable,
  isLive,
  isSeated,
  isSigned,
  levelCost,
  levelOf,
  levelUp,
  liveMult,
  nextCeleb,
  nextSeat,
  seat,
  seatBest,
  seatCount,
  sign,
  signCost,
  tierOf,
  trendMult,
  units,
  unseat,
  upgradeCost,
} from './logic';
import { IritSvg } from './IritSvg';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.followers.color;

export function InfluencerView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [InflTab, string, boolean?][] = [
    ['studio', 'Studio'],
    ['agency', 'Agency', catalogueReady(s, 'influencer')],
    ['irit', 'Irit', upgradesReady(s, 'influencer')],
    ['global', 'Global', globalsReady(s, 'influencer')],
  ];
  return (
    <section class="view game infl" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="influencer">📱 Irit's Influencer Hub</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'influencer'))}
        </div>
      </div>
      <FeedCard />
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.inflTab === id ? ' active' : '') + tut(s, `infl-tab-${id}`)} onClick={() => setUi({ inflTab: id, inflPick: null })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.inflTab === 'studio' && <StudioTab />}
      {ui.inflTab === 'agency' && <AgencyTab />}
      {ui.inflTab === 'irit' && <IritTab />}
      {ui.inflTab === 'global' && <GlobalTab game="influencer" blurb="Global upgrades affect the whole game, not just the hub." />}
    </section>
  );
}

function NicheTag({ id, small }: { id: CelebDef['niche']; small?: boolean }) {
  const s = useGame();
  const n = NICHES[id];
  const hot = s.games.influencer.trend.niche === id;
  return (
    <span class={'niche' + (hot ? ' hot' : '') + (small ? ' small' : '')} style={{ '--n': n.color }}>
      {hot ? '🔥' : n.icon} {n.name}
    </span>
  );
}

/** Trend, live stream and the lineup shortcut. */
function FeedCard() {
  const s = useGame();
  const f = s.games.influencer;
  const live = isLive(s);
  const best = bestLineup(s);
  const better = best.some((id) => !f.seats.includes(id));
  return (
    <div class={'card feed' + (live ? ' live' : '')}>
      <div class="row between tight">
        <span>
          📈 Trending: <NicheTag id={f.trend.niche} /> <b>×{trendMult(s)}</b>
        </span>
        <span class="small" style={{ color: COLOR }}>
          {fmt(followersRate(s))} 👥/s
        </span>
      </div>
      <Bar pct={f.trend.t / TREND.duration} color={NICHES[f.trend.niche].color} />
      <div class="muted small">The feed moves on in {fmtDuration(f.trend.t)}. Celebs in the trending niche earn ×{trendMult(s)}.</div>
      <div class="row gap">
        <button
          class={'btn live-btn grow' + (live ? ' on' : '') + tut(s, 'infl-live')}
          disabled={!live && !canGoLive(s)}
          onClick={() => act((st) => goLive(st))}
        >
          {live ? `🔴 LIVE ×${liveMult(s)} · ${fmtDuration(f.live.t)}` : canGoLive(s) ? `🔴 Go live (×${liveMult(s)}, ${LIVE.durationSec}s)` : `Back on air in ${fmtDuration(f.live.cd)}`}
        </button>
        <button
          class={'btn grow' + (better ? ' primary' : '')}
          disabled={!better}
          onClick={() =>
            act((st) => {
              if (seatBest(st)) toast('✨ Lineup reshuffled for the trend.');
            })
          }
        >
          {better ? '✨ Best lineup' : '✨ Lineup is best'}
        </button>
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
          class={'seg-btn' + (s.games.influencer.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.influencer.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

const IRIT_SAYS = [
  'Ring light on, good side out.',
  "If you didn't post it, did it even happen?",
  'Collabs are just friendships with analytics.',
  'Engagement is up, my coffee is down.',
  'New follower! Hi, mom.',
  'Swipe up for my morning routine.',
];

/** What Irit says in the studio: live and the lineup first, otherwise small talk that changes every few seconds. */
function iritSays(s: ReturnType<typeof useGame>): string {
  const f = s.games.influencer;
  if (isLive(s)) return "Hi besties, we're LIVE! Smash that like!";
  if (f.seats.length < seatCount(s)) return 'An empty seat is a wasted post. Fill it!';
  if (bestLineup(s).some((id) => !f.seats.includes(id))) return `${NICHES[f.trend.niche].icon} ${NICHES[f.trend.niche].name} is trending. Reshuffle the lineup!`;
  return IRIT_SAYS[Math.floor(Date.now() / 9000) % IRIT_SAYS.length];
}

function IritStudio() {
  const s = useGame();
  const live = isLive(s);
  return (
    <div class={'irit-studio' + (live ? ' live' : '')}>
      <span class="ring-light" />
      <IritSvg body cls="studio-irit" />
      {live && <span class="live-badge">🔴 LIVE</span>}
      <span class="studio-phone">🤳</span>
      <div class="irit-bubble">
        <b>Irit</b>
        <span>{iritSays(s)}</span>
      </div>
    </div>
  );
}

function StudioTab() {
  const s = useGame();
  const f = s.games.influencer;
  const empty = seatCount(s) - f.seats.length;
  const bench = CELEBS.filter((c) => isSigned(s, c.id) && !isSeated(s, c.id));
  const pick = ui.inflPick;
  return (
    <>
      <IritStudio />
      <div class="row between">
        <span class="muted small">
          {f.seats.length}/{seatCount(s)} seats. Only seated celebs post.
        </span>
        <BuyAmtToggle />
      </div>
      {pick && (
        <div class="card pick-banner small">
          Who makes room for {celebDef(pick).icon} <b>{celebDef(pick).name}</b>? Tap <b>Swap</b> on a seat.{' '}
          <button class="btn small ghost" onClick={() => setUi({ inflPick: null })}>
            Cancel
          </button>
        </div>
      )}
      <div class="seats">
        {f.seats.map((id) => (
          <SeatCard key={id} id={id} />
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <div class="seat empty" key={`e${i}`}>
            <span class="seat-avatar">🪑</span>
            <span class="muted small">Empty seat. Seat a celeb from your roster or sign one at the Agency.</span>
          </div>
        ))}
        <NewSeat />
      </div>
      {bench.length > 0 && (
        <>
          <div class="section-title">Your roster</div>
          <div class="muted small pad">Signed, but not in a seat. They keep their levels.</div>
          {bench.map((c) => (
            <BenchCard key={c.id} c={c} />
          ))}
        </>
      )}
    </>
  );
}

function SeatCard({ id }: { id: string }) {
  const s = useGame();
  const c = celebDef(id);
  const level = levelOf(s, id);
  const n = buyCount(s, id);
  const cost = levelCost(s, id, n);
  const next = nextMilestone(level);
  const collab = collabMult(s, id);
  const hot = s.games.influencer.trend.niche === c.niche;
  const pick = ui.inflPick;
  return (
    <div class={'seat' + (hot ? ' hot' : '')} style={{ '--n': NICHES[c.niche].color }}>
      <div class="seat-top">
        <span class="seat-avatar">{c.icon}</span>
        <div class="grow">
          <div class="seat-name">{c.name}</div>
          <div class="seat-tags">
            <NicheTag id={c.niche} small />
            {collab > 1 && <span class="chip">🤝×{collab.toFixed(2)}</span>}
          </div>
        </div>
      </div>
      <div class="small">
        Lv {level}
        {milestoneMult(level) > 1 && <span class="chip">×{milestoneMult(level)}</span>}
        <span class="muted">{next ? ` · ×2 at ${next}` : ''}</span>
      </div>
      <div class="small" style={{ color: COLOR }}>
        {fmt(celebRate(s, id))} 👥/s
      </div>
      {pick ? (
        <button class="btn small primary wide" onClick={() => act((st) => (seat(st, pick, id), setUi({ inflPick: null })))}>
          Swap for {celebDef(pick).icon}
        </button>
      ) : (
        <>
          <BuyButton
            s={s}
            wide
            tutId={`infl-lvl-${id}`}
            cur="followers"
            cost={cost}
            disabled={s.currencies.followers.lt(cost)}
            onClick={() => act((st) => levelUp(st, id))}
            label={`Lv +${n}`}
          />
          <button class="btn small ghost seat-off" onClick={() => act((st) => unseat(st, id))}>
            Take a break
          </button>
        </>
      )}
    </div>
  );
}

function NewSeat() {
  const s = useGame();
  const next = nextSeat(s);
  if (!next) return null;
  if (tierOf(s) < next.tier)
    return (
      <div class="seat empty">
        <span class="seat-avatar">🔒</span>
        <span class="muted small">More seats with the Blue Check (villa stage 4).</span>
      </div>
    );
  return (
    <div class="seat empty">
      <span class="seat-avatar">➕</span>
      <span class="muted small">A new seat for one more celeb.</span>
      <BuyButton
        s={s}
        wide
        tutId="infl-seat"
        cur="followers"
        cost={next.cost}
        disabled={s.currencies.followers.lt(next.cost)}
        onClick={() => act((st) => buySeat(st))}
        label="Add seat"
      />
    </div>
  );
}

function BenchCard({ c }: { c: CelebDef }) {
  const s = useGame();
  const full = s.games.influencer.seats.length >= seatCount(s);
  return (
    <div class="card bench-celeb">
      <div class="card-head">
        <span class="big-icon">{c.icon}</span>
        <div class="grow">
          <div class="card-title">
            {c.name} <span class="count">Lv {levelOf(s, c.id)}</span>
          </div>
          <NicheTag id={c.niche} small />
        </div>
        <button
          class={'btn small' + (ui.inflPick === c.id ? ' primary' : '')}
          onClick={() => {
            if (!full) act((st) => seat(st, c.id));
            else setUi({ inflPick: ui.inflPick === c.id ? null : c.id });
          }}
        >
          {full ? 'Swap in' : 'Seat'}
        </button>
      </div>
    </div>
  );
}

function AgencyTab() {
  const s = useGame();
  const tier = tierOf(s);
  const open = CELEBS.filter((c) => !isSigned(s, c.id) && isAvailable(s, c));
  const signed = CELEBS.filter((c) => isSigned(s, c.id));
  const next = nextCeleb(s);
  return (
    <>
      <div class="muted small pad">
        Sign celebs once, keep them forever. Each name is a bigger deal than the last. Same-niche celebs in the seats collab for a bonus.
      </div>
      {open.map((c) => (
        <AgencyCard key={c.id} c={c} />
      ))}
      {open.length === 0 && <div class="card muted small">Nobody new is answering Irit's DMs right now.</div>}
      {next && (
        <div class="card muted small">
          🔒 Next on the list: someone with <b>{next.fame}</b> followers. They'll take a meeting at {fmt(units(next.unlock))} 👥 earned in total
          (now {fmt(s.lifetime.followers)}).
        </div>
      )}
      {tier < 2 && <div class="card muted small">🔒 Real celebrities only talk to the Blue Check (villa stage 4).</div>}
      <div class="section-title">Signed ({signed.length})</div>
      <div class="signed-row">
        {signed.map((c) => (
          <span key={c.id} class="signed-pill" title={c.name}>
            {c.icon}
          </span>
        ))}
      </div>
    </>
  );
}

function AgencyCard({ c }: { c: CelebDef }) {
  const s = useGame();
  const cost = signCost(c);
  return (
    <div class="card agency">
      <div class="card-head">
        <span class="big-icon">{c.icon}</span>
        <div class="grow">
          <div class="card-title">
            {c.name} <span class="chip">{c.fame} followers</span>
          </div>
          <NicheTag id={c.niche} small />
          <div class="muted small">{c.flavor}</div>
          <div class="small" style={{ color: COLOR }}>
            Reach ×{fmt(c.output)} per level (your cousin's is ×1)
          </div>
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        tutId={`infl-sign-${c.id}`}
        cur="followers"
        cost={cost}
        disabled={s.currencies.followers.lt(cost)}
        onClick={() =>
          act((st) => {
            if (!sign(st, c.id)) return;
            const seated = isSeated(st, c.id);
            toast(seated ? `✍️ ${c.name} signed and seated!` : `✍️ ${c.name} signed! Swap them into a seat in the Studio.`);
          })
        }
        label="Sign"
      />
    </div>
  );
}

function IritTab() {
  const s = useGame();
  const tier = tierOf(s);
  return (
    <>
      <div class="card irit">
        <div class="card-head">
          <IritSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Irit</div>
            <div class="muted small">Knows everyone. Has a ring light for every occasion.</div>
          </div>
        </div>
      </div>
      {IRIT_UPGRADES.filter((u) => u.tier <= tier).map((u) => {
        const level = s.games.influencer.upg[u.id];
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
                tutId={`infl-upg-${u.id}`}
                cur="followers"
                cost={cost}
                disabled={s.currencies.followers.lt(cost)}
                onClick={() => act((st) => buyUpgrade(st, u.id))}
                label="Upgrade"
              />
            )}
          </div>
        );
      })}
      {tier < 2 && <div class="card muted small">🔒 The Blue Check (and a Talent Manager) arrive with the villa's fourth stage.</div>}
    </>
  );
}

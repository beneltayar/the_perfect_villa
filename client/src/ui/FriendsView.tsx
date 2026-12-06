import { useEffect, useState } from 'preact/hooks';
import { ACT1_STAGE_COUNT, HUB_STAGES } from '../content/hubStages';
import { ROSTER } from '../content/roster';
import { stageSummary } from '../engine/progress';
import { fmtDuration } from '../engine/format';
import { buffMult } from '../engine/multipliers';
import { BOOST_CAP, boostText } from '../content/balance';
import { getAuth, signInWithGoogle, signOut } from '../net/auth';
import { ONLINE_CONFIGURED } from '../net/config';
import { disablePush, enablePush, pushStatus, type PushStatus } from '../net/push';
import { sendBoost, social, type Friend } from '../net/sync';
import { useGame } from './store';

export function FriendsView() {
  useGame();
  const auth = getAuth();
  return (
    <section class="view friends">
      <h1>Friends</h1>
      {!ONLINE_CONFIGURED ? (
        <div class="card muted">
          Online features aren't set up in this build. Your progress is saved on this device only.
        </div>
      ) : auth.status === 'loading' ? (
        <div class="card muted">Connecting…</div>
      ) : auth.status !== 'signedIn' ? (
        <SignIn />
      ) : (
        <>
          <Account />
          <Notifications />
          <MyBuffs />
          <VillaRace />
          <FriendList />
        </>
      )}
    </section>
  );
}

function SignIn() {
  return (
    <div class="card">
      <p>Sign in to back up your progress, see your friends' villas and high-five them for boosts.</p>
      <p class="small">
        🤝 Signed-in players earn <b>×3 in every game</b> and <b>×1.2 Villa Coins</b>.
      </p>
      <button class="btn primary wide" onClick={() => void signInWithGoogle()}>
        Sign in with Google
      </button>
    </div>
  );
}

function Account() {
  const auth = getAuth();
  const ago = social.lastSync ? Math.floor((Date.now() - social.lastSync) / 1000) : null;
  return (
    <div class="card account">
      <div class="row between tight">
        <span>
          Signed in as <b>{auth.name}</b>
        </span>
        <button class="btn small ghost" onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
      <div class={'small ' + (social.error ? 'err' : 'muted')}>
        {social.error ? `⚠️ ${social.error}` : ago !== null ? `☁️ Synced ${fmtDuration(ago)} ago` : '☁️ Syncing…'}
      </div>
    </div>
  );
}

/** Phone notifications when a friend builds a villa stage (net/push.ts). */
function Notifications() {
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    void pushStatus().then(setStatus);
  }, []);
  if (!status || status === 'unsupported') return null;
  const flip = async () => {
    setBusy(true);
    setError('');
    try {
      setStatus(await (status === 'on' ? disablePush() : enablePush()));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not turn notifications on');
      setStatus(await pushStatus());
    }
    setBusy(false);
  };
  return (
    <div class="card">
      <div class="row between tight">
        <span class="card-title">📲 Phone notifications</span>
        {(status === 'on' || status === 'off') && (
          <button class={'btn small ' + (status === 'on' ? 'ghost' : 'primary')} disabled={busy} onClick={() => void flip()}>
            {status === 'on' ? 'Turn off' : 'Turn on'}
          </button>
        )}
      </div>
      <div class="muted small">
        {status === 'on'
          ? 'On for this device: you hear about it when a friend builds a villa stage.'
          : status === 'off'
            ? 'Get a notification on this device when a friend builds a villa stage.'
            : status === 'denied'
              ? 'Notifications are blocked for this site. Allow them in your browser or phone settings, then come back.'
              : 'On iPhone: tap Share, then "Add to Home Screen", and open the game from there to turn notifications on.'}
      </div>
      {error && <div class="small err">⚠️ {error}</div>}
    </div>
  );
}

function MyBuffs() {
  const s = useGame();
  const live = s.buffs.filter((b) => b.expiresAt > Date.now());
  return (
    <div class="card">
      <div class="card-title">Your boosts {live.length > 0 && <span class="chip hot">×{buffMult(s).toFixed(2)} Villa Coins</span>}</div>
      <div class="muted small">Friend boosts multiply the Villa Coins every game makes. They add up, to at most ×{BOOST_CAP}.</div>
      {live.length === 0 ? (
        <div class="muted small">None right now. High-five an online friend, or wait for someone to hit a milestone.</div>
      ) : (
        live.map((b) => (
          <div key={b.id} class="row between tight small buff-row">
            <span>{b.label}</span>
            <span class="muted">
              {boostText(b.mult)} · {fmtDuration((b.expiresAt - Date.now()) / 1000)}
            </span>
          </div>
        ))
      )}
    </div>
  );
}

interface Racer {
  name: string;
  me: boolean;
  startedAt: number | null;
  stages: [number, number | null, number | null][];
}

const MEDALS = ['🥇', '🥈', '🥉'];

/** Everyone's villa stages side by side: who got there in the least play time. */
function VillaRace() {
  const s = useGame();
  const [all, setAll] = useState(false);
  const racers: Racer[] = [
    { name: 'You', me: true, startedAt: s.createdAt, stages: stageSummary(s) },
    ...social.friends.map((f) => ({ name: f.name, me: false, startedAt: f.summary.startedAt ?? null, stages: f.summary.stages ?? [] })),
  ].filter((r) => r.stages.length > 0);
  const top = Math.max(0, ...racers.flatMap((r) => r.stages.map(([n]) => n)));
  if (top === 0) return null;
  const stages = Array.from({ length: top }, (_, i) => top - i);
  const shown = all ? stages : stages.slice(0, 3);
  const finished = racers.filter((r) => r.stages.some(([n]) => n === ACT1_STAGE_COUNT));
  return (
    <div class="card race">
      <div class="card-title">🏁 Villa race</div>
      <div class="muted small">Play time to reach each stage (time away doesn't count). Fastest first.</div>
      {finished.length > 0 && (
        <div class="race-finished">
          👑 Finished the villa: {finished.map((r) => r.name).join(', ')}
        </div>
      )}
      {shown.map((n) => {
        const st = HUB_STAGES[n - 1];
        const reached = racers
          .map((r) => ({ r, e: r.stages.find(([k]) => k === n) }))
          .filter((x) => x.e)
          .sort((a, b) => (a.e![2] ?? Infinity) - (b.e![2] ?? Infinity) || (a.e![1] ?? Infinity) - (b.e![1] ?? Infinity));
        return (
          <div key={n} class="race-stage">
            <div class="race-stage-name small">
              <b>
                {n}. {st ? `${st.icon} ${st.name}` : `Stage ${n}`}
              </b>
              {n === ACT1_STAGE_COUNT && ' 👑'}
            </div>
            {reached.map(({ r, e }, i) => {
              const [, at, play] = e!;
              const day = at !== null && r.startedAt !== null ? Math.floor((at - r.startedAt) / 86_400_000) + 1 : null;
              return (
                <div key={r.name} class={'race-row small' + (r.me ? ' me' : '')}>
                  <span class="race-medal">{play !== null ? (MEDALS[i] ?? '') : ''}</span>
                  <span class="grow">{r.name}</span>
                  <span class="muted">
                    {play !== null ? `${fmtDuration(play)} played` : 'before the log'}
                    {day !== null && ` · day ${day}`}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
      {stages.length > 3 && (
        <button class="btn small ghost" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${stages.length} stages`}
        </button>
      )}
    </div>
  );
}

function FriendList() {
  if (social.friends.length === 0) {
    return <div class="card muted small">No friends here yet. Send them the link!</div>;
  }
  return (
    <>
      <h2>The group</h2>
      {social.friends.map((f) => (
        <FriendCard key={f.id} f={f} />
      ))}
    </>
  );
}

function FriendCard({ f }: { f: Friend }) {
  const [open, setOpen] = useState(false);
  const sum = f.summary;
  const cooldown = f.boost_ready_at ? (Date.parse(f.boost_ready_at) - Date.now()) / 1000 : 0;
  const canBoost = f.online && cooldown <= 0;
  return (
    <div class="card friend">
      <div class="card-head">
        <span class="avatar">
          {f.avatar_url ? <img src={f.avatar_url} alt="" referrerpolicy="no-referrer" /> : f.name.slice(0, 1).toUpperCase()}
          <span class={'dot' + (f.online ? ' on' : '')} />
        </span>
        <button class="grow friend-main" onClick={() => setOpen(!open)}>
          <div class="card-title">{f.name}</div>
          <div class="muted small">
            🏡 {sum.stageName ?? 'Empty lot'} · stage {sum.hubLevel ?? 0}
          </div>
        </button>
        <button class="btn boost" disabled={!canBoost} onClick={() => void sendBoost(f)}>
          {!f.online ? 'Offline' : cooldown > 0 ? fmtDuration(cooldown) : '🙌 Boost'}
        </button>
      </div>
      {open && (
        <div class="friend-detail small">
          <div class="muted">
            Played {fmtDuration(sum.playTimeSec ?? 0)} · 🪙 {sum.villaLifetime ?? '0'} Villa Coins earned
          </div>
          <div class="tiers">
            {ROSTER.filter((m) => sum.unlocked?.includes(m.id)).map((m) => (
              <span key={m.id} class="chip">
                {m.icon} tier {sum.tiers?.[m.id] ?? 1}
              </span>
            ))}
          </div>
          {(sum.events ?? []).map((e, i) => (
            <div key={i} class="muted">
              • {e.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

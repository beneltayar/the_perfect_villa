import { useState } from 'preact/hooks';
import { ROSTER } from '../content/roster';
import { fmtDuration } from '../engine/format';
import { buffMult } from '../engine/multipliers';
import { getAuth, signInDev, signInWithGoogle, signOut } from '../net/auth';
import { DEV_AUTH, GOOGLE_CONFIGURED, ONLINE_CONFIGURED } from '../net/config';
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
          <MyBuffs />
          <FriendList />
        </>
      )}
    </section>
  );
}

function SignIn() {
  const [name, setName] = useState('');
  return (
    <div class="card">
      <p>Sign in to back up your progress, see your friends' villas and high-five them for boosts.</p>
      {GOOGLE_CONFIGURED && (
        <button class="btn primary wide" onClick={() => void signInWithGoogle()}>
          Sign in with Google
        </button>
      )}
      {DEV_AUTH && (
        <form
          class="row gap"
          onSubmit={(e) => {
            e.preventDefault();
            signInDev(name);
          }}
        >
          <input class="input" placeholder="Dev name" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
          <button class="btn" type="submit">
            Dev sign-in
          </button>
        </form>
      )}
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

function MyBuffs() {
  const s = useGame();
  const live = s.buffs.filter((b) => b.expiresAt > Date.now());
  return (
    <div class="card">
      <div class="card-title">Your boosts {live.length > 0 && <span class="chip hot">×{buffMult(s).toFixed(2)} income</span>}</div>
      {live.length === 0 ? (
        <div class="muted small">None right now. High-five an online friend, or wait for someone to hit a milestone.</div>
      ) : (
        live.map((b) => (
          <div key={b.id} class="row between tight small buff-row">
            <span>{b.label}</span>
            <span class="muted">
              ×{b.mult} · {fmtDuration((b.expiresAt - Date.now()) / 1000)}
            </span>
          </div>
        ))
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

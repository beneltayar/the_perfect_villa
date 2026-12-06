# Going online

The game is at **https://beneltayar.github.io/the_perfect_villa/** (GitHub Pages, deployed by
`.github/workflows/pages.yml`). Without the setup below it runs offline-only. Online play needs a
Supabase project (database + Google sign-in) and a Google OAuth client. There's no app server.

## 1. Supabase project

1. https://supabase.com → New project. Pick a region near the group. Keep **Data API** enabled.
2. Schema: the Supabase GitHub integration applies `supabase/migrations/` on every push to `main`
   (check **Integrations → GitHub** for the run log). Without it, run each migration file in the SQL editor, oldest first.
3. Still in the SQL editor, add the group (lowercase Gmail addresses):
   ```sql
   insert into public.allowed_emails (email) values
     ('you@gmail.com'), ('friend@gmail.com');
   ```
   Add more later the same way. Anyone else can sign in but can't do anything.
4. **Authentication → Sign In / Providers → Email**: turn it off (only Google is used).
5. Note from **Project Settings → API Keys**: the Project URL (`https://<ref>.supabase.co`) and
   the **anon / publishable** key. Both are public by design; the database rules protect the data.

## 2. Google sign-in

1. https://console.cloud.google.com → new project → **APIs & Services → OAuth consent screen**:
   External, app name "The Perfect Villa", scopes `email`, `profile`, `openid`.
   Leave it in **Testing** and add the group's Gmail addresses as test users (up to 100).
2. **Credentials → Create credentials → OAuth client ID** → Web application.
   Authorized redirect URI: `https://<ref>.supabase.co/auth/v1/callback`.
3. Supabase → **Authentication → Sign In / Providers → Google**: enable, paste the client ID and secret.
4. Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://beneltayar.github.io/the_perfect_villa/`
   - Redirect URLs: `https://beneltayar.github.io/the_perfect_villa/**` and `http://localhost:5173/**`

## 3. Point the client at it

Set two repository variables (Settings → Secrets and variables → Actions → **Variables**), or:

```powershell
gh variable set VITE_SUPABASE_URL --body "https://<ref>.supabase.co"
gh variable set VITE_SUPABASE_ANON_KEY --body "<anon key>"
gh workflow run pages.yml
```

After the deploy, the Friends tab shows **Sign in with Google**. For local dev, put the same two
values in `client/.env.local`.

## Changing the database later

Add a new file under `supabase/migrations/` (never edit one that has shipped) and push to `main`;
the GitHub integration applies it. Tuning knobs for boosts are in the `public.rules` table.

## Phone notifications

When a player builds a villa stage, every other player who turned on **📲 Phone notifications**
(Friends screen) gets a push. The client calls the `notify-stage` Edge Function
([supabase/functions/notify-stage](supabase/functions/notify-stage/index.ts)) right after the
stage's group buff fires; it sends the pushes itself (Web Push, no third-party service). One-time setup:

1. Make a VAPID key pair, in `client/`: `npx tsx scripts/vapid-keys.ts`. Keep the output private:
   the private key goes only into Supabase.
2. Supabase dashboard → **Edge Functions → Secrets**: add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`
   and `VAPID_SUBJECT` (a contact, for example `mailto:you@example.com`).
3. Deploy the function (and again whenever it changes):
   `npx supabase functions deploy notify-stage --project-ref <your project ref>`.
4. GitHub → Settings → Secrets and variables → Actions → **Variables**: add
   `VITE_VAPID_PUBLIC_KEY` (the public key; it's public by design), then rerun the Pages deploy.
   For local dev, put it in `client/.env.local` too.

Players turn it on per device. Android: Chrome, or the installed app. iPhone (iOS 16.4+): only
from the Home Screen app (Share → Add to Home Screen, then open it from there).

## Graphing progress and play time

Signed-in players upload a progression log (`progress_log`: one row per milestone with the date,
active play time and time away) and play sessions (`play_sessions`: one row per stretch with the
game on screen). Two views make them easy to chart in the SQL editor (results → **Chart**):

```sql
-- Hours of play each villa stage took, per player
select player, stage, label, play_hours, stage_play_hours, stage_wall_hours from public.stage_times order by player, stage;

-- Online time per player per day
select player, day, sessions, online_hours, play_hours from public.daily_play order by day, player;
```

Stages built before the log existed have a date (if it was in the last 20 builds) but no play time.

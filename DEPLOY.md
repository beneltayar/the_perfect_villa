# Going online

The game is at **https://beneltayar.github.io/the_perfect_villa/** (GitHub Pages, deployed by
`.github/workflows/pages.yml`). Without the setup below it runs offline-only. Online play needs
three free things: a Supabase project (database + Google sign-in), a Google OAuth client, and the
API on Render (`render.yaml`).

## 1. Supabase project

1. https://supabase.com → New project. Pick a region near the group. Keep **Data API** enabled.
2. **SQL Editor** → paste `supabase/migrations/20261202000000_init.sql` → Run.
3. Note from **Project Settings → API Keys**:
   - Project URL (`https://<ref>.supabase.co`)
   - The **anon / publishable** key (public, goes in the client)
   - The **service_role** key from the *Legacy API keys* tab (secret, goes only on Render)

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

## 3. API on Render

1. https://render.com → sign in with GitHub → **New → Blueprint** → pick `the_perfect_villa`.
2. Fill in when asked:
   - `SUPABASE_URL`: the project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: the legacy service_role key
   - `ALLOWED_EMAILS`: the group's Gmail addresses, comma-separated
3. When it's live, open `https://<service>.onrender.com/health`; it should return `{"status": "ok", "dev_mode": false}`.

The free plan sleeps after ~15 minutes idle; the first request after that takes ~30–60 s.
The game keeps working meanwhile and syncs once the API wakes up.

## 4. Point the client at it

Set three repository variables (Settings → Secrets and variables → Actions → **Variables**), or:

```powershell
gh variable set VITE_API_URL --body "https://<service>.onrender.com"
gh variable set VITE_SUPABASE_URL --body "https://<ref>.supabase.co"
gh variable set VITE_SUPABASE_ANON_KEY --body "<anon key>"
gh workflow run pages.yml
```

After the deploy, the Friends tab shows **Sign in with Google**.

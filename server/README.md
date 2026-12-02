# Perfect Villa API (FastAPI + Supabase)

The client owns all game state. This service only stores saves, relays boosts and
group buffs, and serves view-only friend summaries.

## Local development (no Supabase needed)

`DEV_MODE=true` keeps everything in memory and accepts `Bearer dev:<name>` tokens, so the
client's **Dev sign-in** works with any name.

```powershell
cd server
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt -r requirements-dev.txt
$env:DEV_MODE="true"; $env:CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"
.venv\Scripts\uvicorn app.main:app --port 8000
```

Then in `client/`, copy `.env.example` to `.env.local` (it already points at
`http://localhost:8000` with dev sign-in on) and run `npm run dev`. To try two players,
open `http://localhost:5173` and `http://127.0.0.1:5173`: they have separate local saves.

Tests: `.venv\Scripts\python -m pytest`

## Production setup

Step-by-step hosting guide (Supabase, Google, Render, GitHub Pages): [../DEPLOY.md](../DEPLOY.md).

1. Create a Supabase project.
2. Auth → Providers → **Google**: enable it with a Google OAuth client
   (Google Cloud Console → Credentials → OAuth client ID, type "Web application",
   authorized redirect URI `https://<project>.supabase.co/auth/v1/callback`).
3. Auth → URL Configuration: add the site URL where the client is hosted.
4. Apply `../supabase/migrations/*.sql` (Supabase CLI `supabase db push`, or paste into the SQL editor).
5. Server env (`.env`, see `.env.example`): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
   `ALLOWED_EMAILS` (the group's Google emails), `CORS_ORIGINS` (the client's URL).
6. Client env: `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; leave `VITE_DEV_AUTH` unset.

## Endpoints

| Method | Path            | Purpose                                         |
|--------|-----------------|-------------------------------------------------|
| GET    | /health         | Liveness                                        |
| GET    | /me             | Who am I (also marks you online)                |
| GET    | /me/save        | Latest cloud save                               |
| PUT    | /me/save        | Store save (409 if the server has a newer one)  |
| PUT    | /me/summary     | Public summary for friend views                 |
| POST   | /me/heartbeat   | Presence ("online")                             |
| GET    | /friends        | Friends, online status, boost cooldown, summaries |
| POST   | /boosts         | High-five an online friend (both get ×2 for 10 min, 30 min cooldown) |
| GET    | /me/boosts      | Active boosts on me                             |
| POST   | /group-buffs    | Fire a group buff from an achievement (once each) |
| GET    | /group-buffs    | Active group buffs                              |

Every call except `/health` needs `Authorization: Bearer <token>` and counts as presence.

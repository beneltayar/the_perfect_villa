# Perfect Villa API (FastAPI + Supabase)

The client owns all game state. This service only stores saves, relays boosts and
group buffs, and serves view-only friend summaries.

**Status:** skeleton. Not yet wired to the client.

## Setup

1. Create a Supabase project. Enable the **Google** provider under Auth → Providers.
2. Apply `../supabase/migrations/*.sql` (with the Supabase CLI `supabase db push`, or paste
   the SQL into the SQL editor).
3. Copy `.env.example` to `.env` and fill it in.
4. Run:

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\uvicorn app.main:app --reload
```

## Endpoints

| Method | Path            | Purpose                                         |
|--------|-----------------|-------------------------------------------------|
| GET    | /health         | Liveness                                        |
| GET    | /me/save        | Latest cloud save                               |
| PUT    | /me/save        | Store save (409 if the server has a newer one)  |
| PUT    | /me/summary     | Public summary for friend views                 |
| POST   | /me/heartbeat   | Presence ("online")                             |
| GET    | /friends        | Friends, online status, summaries               |
| POST   | /boosts         | High-five an online friend (both get boosted)   |
| GET    | /me/boosts      | Active boosts on me                             |
| POST   | /group-buffs    | Fire a group buff from an achievement           |
| GET    | /group-buffs    | Active group buffs                              |

All endpoints except `/health` need `Authorization: Bearer <Supabase access token>`.

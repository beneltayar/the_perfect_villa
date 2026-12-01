"""
The Perfect Villa API.

The client runs the whole game. This service only:
  1. stores save blobs,
  2. relays friend boosts and group buffs,
  3. serves view-only friend summaries.
"""

from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from supabase import Client

from .auth import User, current_user
from .config import Settings, get_settings
from .db import get_db

app = FastAPI(title="The Perfect Villa API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)


def now() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: datetime) -> str:
    return dt.isoformat()


def touch_profile(db: Client, user: User) -> None:
    db.table("profiles").upsert(
        {
            "id": user.id,
            "display_name": user.name,
            "avatar_url": user.avatar_url,
            "last_seen": iso(now()),
        }
    ).execute()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


# ---------- saves ----------


class SaveIn(BaseModel):
    data: str = Field(max_length=2_000_000)
    save_version: int


@app.get("/me/save")
def get_save(user: User = Depends(current_user), db: Client = Depends(get_db)) -> dict[str, Any] | None:
    touch_profile(db, user)
    rows = db.table("saves").select("*").eq("user_id", user.id).execute().data
    return rows[0] if rows else None


@app.put("/me/save")
def put_save(body: SaveIn, user: User = Depends(current_user), db: Client = Depends(get_db)) -> dict[str, Any]:
    touch_profile(db, user)
    rows = db.table("saves").select("save_version").eq("user_id", user.id).execute().data
    if rows and rows[0]["save_version"] > body.save_version:
        raise HTTPException(status.HTTP_409_CONFLICT, "A newer save exists on the server")
    db.table("saves").upsert(
        {"user_id": user.id, "data": body.data, "save_version": body.save_version, "updated_at": iso(now())}
    ).execute()
    return {"ok": True}


# ---------- presence & friend views ----------


class SummaryIn(BaseModel):
    summary: dict[str, Any]


@app.put("/me/summary")
def put_summary(body: SummaryIn, user: User = Depends(current_user), db: Client = Depends(get_db)) -> dict[str, bool]:
    touch_profile(db, user)
    db.table("summaries").upsert({"user_id": user.id, "summary": body.summary, "updated_at": iso(now())}).execute()
    return {"ok": True}


@app.post("/me/heartbeat")
def heartbeat(user: User = Depends(current_user), db: Client = Depends(get_db)) -> dict[str, bool]:
    touch_profile(db, user)
    return {"ok": True}


@app.get("/friends")
def friends(
    user: User = Depends(current_user),
    db: Client = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> list[dict[str, Any]]:
    profiles = db.table("profiles").select("*").neq("id", user.id).execute().data
    summaries = {r["user_id"]: r["summary"] for r in db.table("summaries").select("*").execute().data}
    online_after = now() - timedelta(seconds=settings.online_window_seconds)
    return [
        {
            "id": p["id"],
            "name": p["display_name"],
            "avatar_url": p["avatar_url"],
            "online": datetime.fromisoformat(p["last_seen"]) >= online_after,
            "summary": summaries.get(p["id"], {}),
        }
        for p in profiles
    ]


# ---------- boosts ----------


class BoostIn(BaseModel):
    to_user: str


@app.post("/boosts")
def send_boost(
    body: BoostIn,
    user: User = Depends(current_user),
    db: Client = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    if body.to_user == user.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You can't boost yourself")
    touch_profile(db, user)

    target = db.table("profiles").select("last_seen").eq("id", body.to_user).execute().data
    if not target:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such player")
    if datetime.fromisoformat(target[0]["last_seen"]) < now() - timedelta(seconds=settings.online_window_seconds):
        raise HTTPException(status.HTTP_409_CONFLICT, "Friend is not online")

    cooldown_after = iso(now() - timedelta(minutes=settings.boost_cooldown_minutes))
    recent = (
        db.table("boosts")
        .select("id")
        .eq("from_user", user.id)
        .eq("to_user", body.to_user)
        .gte("created_at", cooldown_after)
        .execute()
        .data
    )
    if recent:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Boost on cooldown")

    expires = now() + timedelta(minutes=settings.boost_minutes)
    # A high five boosts both players.
    db.table("boosts").insert(
        [
            {"from_user": user.id, "to_user": body.to_user, "mult": settings.boost_mult, "expires_at": iso(expires)},
            {"from_user": body.to_user, "to_user": user.id, "mult": settings.boost_mult, "expires_at": iso(expires)},
        ]
    ).execute()
    return {"ok": True, "expires_at": iso(expires)}


@app.get("/me/boosts")
def my_boosts(user: User = Depends(current_user), db: Client = Depends(get_db)) -> list[dict[str, Any]]:
    return db.table("boosts").select("*").eq("to_user", user.id).gt("expires_at", iso(now())).execute().data


# ---------- group buffs ----------


class GroupBuffIn(BaseModel):
    achievement_id: str = Field(max_length=100)


# Server-side catalogue so clients can't invent buffs. Grows with the game.
GROUP_BUFFS: dict[str, dict[str, Any]] = {
    "villa_stage_1": {"effect": {"kind": "incomeAll", "mult": 1.1}, "hours": 24},
}


@app.post("/group-buffs")
def fire_group_buff(body: GroupBuffIn, user: User = Depends(current_user), db: Client = Depends(get_db)) -> dict[str, Any]:
    spec = GROUP_BUFFS.get(body.achievement_id)
    if not spec:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown achievement")
    expires = now() + timedelta(hours=spec["hours"])
    res = (
        db.table("group_buffs")
        .upsert(
            {
                "source_user": user.id,
                "achievement_id": body.achievement_id,
                "effect": spec["effect"],
                "expires_at": iso(expires),
            },
            on_conflict="source_user,achievement_id",
            ignore_duplicates=True,
        )
        .execute()
    )
    return {"ok": True, "created": bool(res.data)}


@app.get("/group-buffs")
def active_group_buffs(_: User = Depends(current_user), db: Client = Depends(get_db)) -> list[dict[str, Any]]:
    return db.table("group_buffs").select("*").gt("expires_at", iso(now())).execute().data

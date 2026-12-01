"""
The Perfect Villa API.

The client runs the whole game. This service only:
  1. stores save blobs,
  2. relays friend boosts and group buffs,
  3. serves view-only friend summaries.
"""

from datetime import timedelta
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .auth import User, current_user
from .config import Settings, get_settings
from .store import Store, get_store, now, parse_ts

app = FastAPI(title="The Perfect Villa API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)


def me(user: User = Depends(current_user), store: Store = Depends(get_store)) -> User:
    """Authenticated user; every call also counts as presence."""
    store.touch_profile(user.id, user.name, user.avatar_url)
    return user


def is_online(profile: dict[str, Any], settings: Settings) -> bool:
    return parse_ts(profile["last_seen"]) >= now() - timedelta(seconds=settings.online_window_seconds)


@app.get("/health")
def health() -> dict[str, Any]:
    return {"status": "ok", "dev_mode": get_settings().dev_mode}


@app.get("/me")
def whoami(user: User = Depends(me)) -> dict[str, Any]:
    return {"id": user.id, "name": user.name, "avatar_url": user.avatar_url}


# ---------- saves ----------


class SaveIn(BaseModel):
    data: str = Field(max_length=2_000_000)
    save_version: int


@app.get("/me/save")
def get_save(user: User = Depends(me), store: Store = Depends(get_store)) -> dict[str, Any] | None:
    return store.get_save(user.id)


@app.put("/me/save")
def put_save(body: SaveIn, user: User = Depends(me), store: Store = Depends(get_store)) -> dict[str, bool]:
    if not store.put_save(user.id, body.data, body.save_version):
        raise HTTPException(status.HTTP_409_CONFLICT, "A newer save exists on the server")
    return {"ok": True}


# ---------- presence & friend views ----------


class SummaryIn(BaseModel):
    summary: dict[str, Any]


@app.put("/me/summary")
def put_summary(body: SummaryIn, user: User = Depends(me), store: Store = Depends(get_store)) -> dict[str, bool]:
    store.put_summary(user.id, body.summary)
    return {"ok": True}


@app.post("/me/heartbeat")
def heartbeat(_: User = Depends(me)) -> dict[str, bool]:
    return {"ok": True}


@app.get("/friends")
def friends(
    user: User = Depends(me),
    store: Store = Depends(get_store),
    settings: Settings = Depends(get_settings),
) -> list[dict[str, Any]]:
    summaries = store.get_summaries()
    out = []
    for p in store.get_profiles():
        if p["id"] == user.id:
            continue
        last = store.last_boost_at(user.id, p["id"])
        ready_at = last + timedelta(minutes=settings.boost_cooldown_minutes) if last else None
        out.append(
            {
                "id": p["id"],
                "name": p["display_name"],
                "avatar_url": p["avatar_url"],
                "online": is_online(p, settings),
                "boost_ready_at": ready_at.isoformat() if ready_at and ready_at > now() else None,
                "summary": summaries.get(p["id"], {}),
            }
        )
    out.sort(key=lambda f: (not f["online"], f["name"].lower()))
    return out


# ---------- boosts ----------


class BoostIn(BaseModel):
    to_user: str


@app.post("/boosts")
def send_boost(
    body: BoostIn,
    user: User = Depends(me),
    store: Store = Depends(get_store),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    if body.to_user == user.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You can't boost yourself")
    target = next((p for p in store.get_profiles() if p["id"] == body.to_user), None)
    if not target:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such player")
    if not is_online(target, settings):
        raise HTTPException(status.HTTP_409_CONFLICT, "Your friend isn't online")
    last = store.last_boost_at(user.id, body.to_user)
    if last and last > now() - timedelta(minutes=settings.boost_cooldown_minutes):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Boost on cooldown")

    expires = (now() + timedelta(minutes=settings.boost_minutes)).isoformat()
    # A high five boosts both players.
    store.add_boosts(
        [
            {"from_user": user.id, "to_user": body.to_user, "mult": settings.boost_mult, "expires_at": expires},
            {"from_user": body.to_user, "to_user": user.id, "mult": settings.boost_mult, "expires_at": expires},
        ]
    )
    return {"ok": True, "expires_at": expires}


@app.get("/me/boosts")
def my_boosts(user: User = Depends(me), store: Store = Depends(get_store)) -> list[dict[str, Any]]:
    names = {p["id"]: p["display_name"] for p in store.get_profiles()}
    return [
        {
            "id": b["id"],
            "from_name": names.get(b["from_user"], "A friend"),
            "mult": b["mult"],
            "expires_at": parse_ts(b["expires_at"]).isoformat(),
        }
        for b in store.boosts_to(user.id, now())
    ]


# ---------- group buffs ----------

# Server-side catalogue so clients can't invent buffs. Grows with the game.
GROUP_BUFFS: dict[str, dict[str, Any]] = {
    f"villa_stage_{n}": {"mult": 1.25, "hours": 24, "text": f"built villa stage {n}"} for n in range(1, 13)
}


class GroupBuffIn(BaseModel):
    achievement_id: str = Field(max_length=100)


@app.post("/group-buffs")
def fire_group_buff(body: GroupBuffIn, user: User = Depends(me), store: Store = Depends(get_store)) -> dict[str, Any]:
    spec = GROUP_BUFFS.get(body.achievement_id)
    if not spec:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown achievement")
    created = store.add_group_buff(
        {
            "source_user": user.id,
            "achievement_id": body.achievement_id,
            "effect": {"kind": "incomeAll", "mult": spec["mult"]},
            "expires_at": (now() + timedelta(hours=spec["hours"])).isoformat(),
        }
    )
    return {"ok": True, "created": created}


@app.get("/group-buffs")
def active_group_buffs(_: User = Depends(me), store: Store = Depends(get_store)) -> list[dict[str, Any]]:
    names = {p["id"]: p["display_name"] for p in store.get_profiles()}
    out = []
    for b in store.group_buffs(now()):
        spec = GROUP_BUFFS.get(b["achievement_id"], {})
        out.append(
            {
                "id": b["id"],
                "source_name": names.get(b["source_user"], "Someone"),
                "text": spec.get("text", b["achievement_id"]),
                "mult": b["effect"].get("mult", 1),
                "expires_at": parse_ts(b["expires_at"]).isoformat(),
            }
        )
    return out

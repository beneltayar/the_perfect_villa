"""
Storage behind the API. `SupabaseStore` talks to Postgres via Supabase;
`MemoryStore` keeps everything in process for local development and tests.
"""

from __future__ import annotations

import threading
from dataclasses import dataclass, field
from datetime import datetime, timezone
from functools import lru_cache
from typing import Any, Protocol

from .config import get_settings


def now() -> datetime:
    return datetime.now(timezone.utc)


def parse_ts(v: str | datetime) -> datetime:
    return v if isinstance(v, datetime) else datetime.fromisoformat(v)


class Store(Protocol):
    def touch_profile(self, user_id: str, name: str, avatar_url: str | None) -> None: ...
    def get_profiles(self) -> list[dict[str, Any]]: ...
    def get_save(self, user_id: str) -> dict[str, Any] | None: ...
    def put_save(self, user_id: str, data: str, save_version: int) -> bool:
        """Store the save unless the stored one is newer. Returns False on conflict."""
        ...
    def get_summaries(self) -> dict[str, dict[str, Any]]: ...
    def put_summary(self, user_id: str, summary: dict[str, Any]) -> None: ...
    def last_boost_at(self, from_user: str, to_user: str) -> datetime | None: ...
    def add_boosts(self, rows: list[dict[str, Any]]) -> None: ...
    def boosts_to(self, user_id: str, after: datetime) -> list[dict[str, Any]]: ...
    def add_group_buff(self, row: dict[str, Any]) -> bool:
        """Insert unless (source_user, achievement_id) exists. Returns True if inserted."""
        ...
    def group_buffs(self, after: datetime) -> list[dict[str, Any]]: ...


# ---------------------------------------------------------------- memory


@dataclass
class MemoryStore:
    profiles: dict[str, dict[str, Any]] = field(default_factory=dict)
    saves: dict[str, dict[str, Any]] = field(default_factory=dict)
    summaries: dict[str, dict[str, Any]] = field(default_factory=dict)
    boosts: list[dict[str, Any]] = field(default_factory=list)
    buffs: list[dict[str, Any]] = field(default_factory=list)
    lock: threading.Lock = field(default_factory=threading.Lock)

    def touch_profile(self, user_id, name, avatar_url):
        with self.lock:
            self.profiles[user_id] = {"id": user_id, "display_name": name, "avatar_url": avatar_url, "last_seen": now()}

    def get_profiles(self):
        return list(self.profiles.values())

    def get_save(self, user_id):
        return self.saves.get(user_id)

    def put_save(self, user_id, data, save_version):
        with self.lock:
            cur = self.saves.get(user_id)
            if cur and cur["save_version"] > save_version:
                return False
            self.saves[user_id] = {"user_id": user_id, "data": data, "save_version": save_version, "updated_at": now()}
            return True

    def get_summaries(self):
        return dict(self.summaries)

    def put_summary(self, user_id, summary):
        self.summaries[user_id] = summary

    def last_boost_at(self, from_user, to_user):
        times = [b["created_at"] for b in self.boosts if b["from_user"] == from_user and b["to_user"] == to_user]
        return max(times) if times else None

    def add_boosts(self, rows):
        with self.lock:
            for r in rows:
                self.boosts.append({**r, "id": len(self.boosts) + 1, "created_at": now()})

    def boosts_to(self, user_id, after):
        return [b for b in self.boosts if b["to_user"] == user_id and parse_ts(b["expires_at"]) > after]

    def add_group_buff(self, row):
        with self.lock:
            if any(b["source_user"] == row["source_user"] and b["achievement_id"] == row["achievement_id"] for b in self.buffs):
                return False
            self.buffs.append({**row, "id": len(self.buffs) + 1, "created_at": now()})
            return True

    def group_buffs(self, after):
        return [b for b in self.buffs if parse_ts(b["expires_at"]) > after]


# ---------------------------------------------------------------- supabase


class SupabaseStore:
    def __init__(self) -> None:
        from supabase import create_client

        s = get_settings()
        self.db = create_client(s.supabase_url, s.supabase_service_role_key)

    def touch_profile(self, user_id, name, avatar_url):
        self.db.table("profiles").upsert(
            {"id": user_id, "display_name": name, "avatar_url": avatar_url, "last_seen": now().isoformat()}
        ).execute()

    def get_profiles(self):
        return self.db.table("profiles").select("*").execute().data

    def get_save(self, user_id):
        rows = self.db.table("saves").select("*").eq("user_id", user_id).execute().data
        return rows[0] if rows else None

    def put_save(self, user_id, data, save_version):
        cur = self.get_save(user_id)
        if cur and cur["save_version"] > save_version:
            return False
        self.db.table("saves").upsert(
            {"user_id": user_id, "data": data, "save_version": save_version, "updated_at": now().isoformat()}
        ).execute()
        return True

    def get_summaries(self):
        return {r["user_id"]: r["summary"] for r in self.db.table("summaries").select("*").execute().data}

    def put_summary(self, user_id, summary):
        self.db.table("summaries").upsert({"user_id": user_id, "summary": summary, "updated_at": now().isoformat()}).execute()

    def last_boost_at(self, from_user, to_user):
        rows = (
            self.db.table("boosts")
            .select("created_at")
            .eq("from_user", from_user)
            .eq("to_user", to_user)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
            .data
        )
        return parse_ts(rows[0]["created_at"]) if rows else None

    def add_boosts(self, rows):
        self.db.table("boosts").insert(rows).execute()

    def boosts_to(self, user_id, after):
        return self.db.table("boosts").select("*").eq("to_user", user_id).gt("expires_at", after.isoformat()).execute().data

    def add_group_buff(self, row):
        res = (
            self.db.table("group_buffs")
            .upsert(row, on_conflict="source_user,achievement_id", ignore_duplicates=True)
            .execute()
        )
        return bool(res.data)

    def group_buffs(self, after):
        return self.db.table("group_buffs").select("*").gt("expires_at", after.isoformat()).execute().data


@lru_cache
def get_store() -> Store:
    return MemoryStore() if get_settings().dev_mode else SupabaseStore()

import os

os.environ["DEV_MODE"] = "true"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.store import MemoryStore, get_store  # noqa: E402


def client() -> TestClient:
    store = MemoryStore()
    app.dependency_overrides[get_store] = lambda: store
    return TestClient(app)


def auth(name: str) -> dict[str, str]:
    return {"Authorization": f"Bearer dev:{name}"}


def test_requires_auth():
    c = client()
    assert c.get("/me").status_code == 401


def test_save_roundtrip_and_conflict():
    c = client()
    assert c.get("/me/save", headers=auth("benel")).json() is None
    assert c.put("/me/save", json={"data": "v2", "save_version": 2}, headers=auth("benel")).status_code == 200
    assert c.put("/me/save", json={"data": "v1", "save_version": 1}, headers=auth("benel")).status_code == 409
    assert c.get("/me/save", headers=auth("benel")).json()["data"] == "v2"
    # Other players have their own saves.
    assert c.get("/me/save", headers=auth("amit")).json() is None


def test_friends_and_boosts():
    c = client()
    c.get("/me", headers=auth("benel"))
    c.put("/me/summary", json={"summary": {"hubLevel": 2}}, headers=auth("skuchi"))
    friends = c.get("/friends", headers=auth("benel")).json()
    assert [f["name"] for f in friends] == ["skuchi"]
    assert friends[0]["online"] is True
    assert friends[0]["summary"] == {"hubLevel": 2}

    skuchi = friends[0]["id"]
    assert c.post("/boosts", json={"to_user": skuchi}, headers=auth("benel")).status_code == 200
    assert c.post("/boosts", json={"to_user": skuchi}, headers=auth("benel")).status_code == 429
    # Both sides are boosted.
    assert c.get("/me/boosts", headers=auth("skuchi")).json()[0]["from_name"] == "benel"
    assert c.get("/me/boosts", headers=auth("benel")).json()[0]["from_name"] == "skuchi"
    assert c.get("/friends", headers=auth("benel")).json()[0]["boost_ready_at"] is not None


def test_group_buffs_once_per_achievement():
    c = client()
    r = c.post("/group-buffs", json={"achievement_id": "villa_stage_1"}, headers=auth("amit"))
    assert r.json()["created"] is True
    r = c.post("/group-buffs", json={"achievement_id": "villa_stage_1"}, headers=auth("amit"))
    assert r.json()["created"] is False
    assert c.post("/group-buffs", json={"achievement_id": "made_up"}, headers=auth("amit")).status_code == 404
    buffs = c.get("/group-buffs", headers=auth("iftach")).json()
    assert len(buffs) == 1 and buffs[0]["source_name"] == "amit" and buffs[0]["mult"] == 1.25

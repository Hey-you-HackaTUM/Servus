import pytest
from fastapi.testclient import TestClient

from app.admin import app as admin_app
from app.config import settings
from app.public import app as public_app
from app.services import rate_limit

public = TestClient(public_app)
admin = TestClient(admin_app)


@pytest.fixture(autouse=True)
def fresh_state(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "db_path", tmp_path / "test.db")
    rate_limit.reset()


def submit(text="Your code reviews are kind.", challenge="compliments"):
    return public.post("/api/entries", json={"challenge": challenge, "text": text})


def test_entry_is_hidden_until_approved():
    assert submit().status_code == 201
    assert public.get("/api/state").json()["compliments"]["entries"] == []

    entry = admin.get("/api/admin/entries").json()[0]
    approved = admin.post(f"/api/admin/entries/{entry['id']}/approve", json={"text": "Kind reviews!"})
    assert approved.status_code == 200

    board = public.get("/api/state").json()["compliments"]
    assert board["count"] == 1
    assert board["entries"][0]["text"] == "Kind reviews!"


def test_reactions_only_count_for_approved_entries():
    submit()
    entry_id = admin.get("/api/admin/entries").json()[0]["id"]
    assert public.post(f"/api/entries/{entry_id}/react").status_code == 404

    admin.post(f"/api/admin/entries/{entry_id}/approve", json={"text": "Kind reviews!"})
    assert public.post(f"/api/entries/{entry_id}/react").status_code == 200


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("get", "/api/admin/entries"),
        ("get", "/api/admin/config"),
        ("post", "/api/admin/entries/1/approve"),
        ("delete", "/api/admin/entries/1"),
        ("put", "/api/admin/challenges/meme"),
    ],
)
def test_public_app_has_no_admin_routes(method, path):
    assert getattr(public, method)(path).status_code == 404


def test_coffee_adds_up():
    public.post("/api/coffee", json={"size": "espresso"})
    response = public.post("/api/coffee", json={"size": "mug"})
    assert response.json() == {"paused": False, "cups": 2, "ml": 390}


def test_paused_challenge_rejects_submissions():
    admin.put("/api/admin/challenges/coffee", json={"paused": True})
    admin.put("/api/admin/challenges/meme", json={"paused": True})
    assert public.post("/api/coffee", json={"size": "cup"}).status_code == 409
    assert submit(challenge="meme").status_code == 409
    assert submit().status_code == 201


@pytest.mark.parametrize("text", ["", "  a ", "x" * 141])
def test_invalid_text_is_rejected(text):
    assert submit(text).status_code == 422


def test_rate_limit():
    codes = [submit().status_code for _ in range(21)]
    assert codes[-1] == 429
    assert codes[:-1] == [201] * 20


def test_uptime_monitors_may_use_head():
    assert public.head("/api/health").status_code == 200

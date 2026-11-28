import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def fresh_db(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "db_path", tmp_path / "test.db")
    monkeypatch.setattr(settings, "public_url", "https://example.org")


def test_seeded_sticker_opens_its_quest() -> None:
    res = client.get("/api/tags/coffee")  # codes are case-insensitive
    assert res.status_code == 200
    assert res.json() == {
        "id": "COFFEE",
        "quest": "hack-coffee",
        "label": "hackaTUM · coffee machine",
        "url": "https://example.org/coffee",  # the address printed on the poster
    }


def test_unknown_sticker() -> None:
    assert client.get("/api/tags/NOPE1").status_code == 404
    assert client.get("/api/tags/bad code").status_code == 422


def test_create_scan_and_list() -> None:
    res = client.post("/api/tags", json={"quest": "stairway", "label": "U3 Marienplatz"})
    assert res.status_code == 201
    tag = res.json()
    assert len(tag["id"]) == 5 and tag["scans"] == 0
    assert tag["url"] == f"https://example.org/{tag['id'].lower()}"

    assert client.post(f"/api/tags/{tag['id']}/scans").status_code == 204
    assert client.post(f"/api/tags/{tag['id']}/scans").status_code == 204
    listed = client.get("/api/tags", params={"quest": "stairway"}).json()
    mine = next(t for t in listed if t["id"] == tag["id"])
    assert mine["scans"] == 2 and mine["last_scan"] is not None


def test_own_code_must_be_free_and_not_a_page() -> None:
    assert client.post("/api/tags", json={"quest": "eisbach", "id": "WAVE"}).status_code == 201
    assert client.post("/api/tags", json={"quest": "eisbach", "id": "wave"}).status_code == 409
    assert client.post("/api/tags", json={"quest": "eisbach", "id": "screen"}).status_code == 409


def test_paused_sticker_stops_working_and_can_be_moved() -> None:
    assert client.patch("/api/tags/MEME", json={"active": False}).json()["active"] is False
    assert client.get("/api/tags/MEME").status_code == 404
    assert client.post("/api/tags/MEME/scans").status_code == 404
    moved = client.patch("/api/tags/MEME", json={"active": True, "quest": "meme-week"}).json()
    assert moved["quest"] == "meme-week"
    assert client.get("/api/tags/MEME").json()["quest"] == "meme-week"


def test_qr_code_is_an_svg_for_the_sticker_address() -> None:
    res = client.get("/api/tags/COMPLIMENT/qr.svg", params={"download": True})
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("image/svg+xml")
    assert "sticker-compliment.svg" in res.headers["content-disposition"]
    assert res.text.startswith("<svg") and 'fill="#3355B3"' in res.text


def test_pages_and_files_from_the_built_frontend(tmp_path, monkeypatch) -> None:
    from app.admin import app as admin_app
    from app.public import app as public_app

    (tmp_path / "index.html").write_text("<html>app</html>")
    (tmp_path / "admin.html").write_text("<html>desk</html>")
    monkeypatch.setattr(settings, "frontend_dist", tmp_path)
    public, admin = TestClient(public_app), TestClient(admin_app)

    for path in ["/", "/screen", "/meme", "/coffee", "/compliment", "/s/coffee", "/wall"]:
        assert public.get(path).text == "<html>app</html>", path
        assert public.head(path).status_code == 200, path
    assert admin.get("/").text == "<html>desk</html>"  # the quest desk is only here
    assert admin.get("/preview").text == "<html>app</html>"
    for path in ["/admin.html", "/api", "/api/anything", "/api/tags", "/missing.js"]:
        assert public.get(path).status_code == 404, path


@pytest.mark.parametrize(
    ("method", "path", "expected"),
    # no list, create or edit on the public app
    [("get", "/api/tags", 404), ("post", "/api/tags", 405), ("patch", "/api/tags/MEME", 405)],
)
def test_public_app_cannot_manage_stickers(method, path, expected) -> None:
    from app.public import app as public_app

    assert getattr(TestClient(public_app), method)(path).status_code in (404, 405)
    assert client.get("/api/tags/MEME").json()["quest"] == "hack-memes"

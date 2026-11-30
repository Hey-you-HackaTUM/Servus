import io
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.admin import app as admin_app
from app.features.memes.services import meme_service, voting_service
from app.infrastructure import media, rate_limit
from app.public import app as public_app

public = TestClient(public_app)
admin = TestClient(admin_app)
DESK = {"X-Quest-Desk": "1"}


def picture(fmt="PNG", size=(60, 40), **options) -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", size, "red").save(buffer, fmt, **options)
    return buffer.getvalue()


def upload(client, path="/api/memes", data=None, title="My meme", headers=None):
    return client.post(
        path,
        files={"image": ("a.png", data or picture(), "image/png")},
        data={"title": title},
        headers=headers,
    )


# ---------- memes ----------


def test_starter_memes_are_there_once():
    board = public.get("/api/memes").json()
    assert len(board["memes"]) == len(meme_service.SEEDS) and board["votes"] == 0
    admin.delete("/api/admin/memes/seed-hack-3am")
    assert len(public.get("/api/memes").json()["memes"]) == len(meme_service.SEEDS) - 1


def test_upload_stays_private_until_approved():
    assert upload(public).status_code == 201
    pending = [m for m in admin.get("/api/admin/memes").json() if m["status"] == "pending"]
    assert len(pending) == 1
    name = pending[0]["src"].rsplit("/", 1)[1]

    assert admin.get(pending[0]["src"]).status_code == 200
    assert public.get(f"/api/media/{name}").status_code == 404
    assert "My meme" not in [m["title"] for m in public.get("/api/memes").json()["memes"]]

    admin.patch(f"/api/admin/memes/{pending[0]['id']}", json={"status": "approved", "title": "Better"})
    shown = next(m for m in public.get("/api/memes").json()["memes"] if m["id"] == pending[0]["id"])
    assert shown["title"] == ""  # titles stay private for now
    assert public.get(shown["src"]).headers["content-type"] == "image/jpeg"


def test_team_uploads_are_live_at_once_and_can_be_deleted():
    meme = upload(admin, "/api/admin/memes", headers=DESK).json()
    assert meme["status"] == "approved"
    name = meme["src"].rsplit("/", 1)[1]
    assert public.get(f"/api/media/{name}").status_code == 200
    assert admin.delete(f"/api/admin/memes/{meme['id']}").status_code == 200
    assert media.path_of(name) is None  # the file is gone too


def test_team_upload_needs_the_desk_header():
    assert upload(admin, "/api/admin/memes").status_code == 422


def test_uploads_are_re_encoded_without_metadata():
    exif = Image.Exif()
    exif[0x010E] = "secret location"
    upload(public, data=picture("JPEG", (3000, 1000), exif=exif))
    stored = next(media.folder().iterdir())
    assert b"secret location" not in stored.read_bytes()
    with Image.open(stored) as image:
        assert image.format == "JPEG" and max(image.size) == media.MAX_SIDE


@pytest.mark.parametrize("data", [b"<svg onload=alert(1)></svg>", b"not a picture", picture("BMP"), b""])
def test_only_real_pictures_are_accepted(data):
    response = public.post("/api/memes", files={"image": ("a.png", data, "image/png")})
    assert response.status_code == 422


def test_too_large_upload_is_rejected():
    assert upload(public, data=b"x" * (media.MAX_UPLOAD_BYTES + 100_000)).status_code == 413


def vote(winner, loser, voter="device-0001"):
    return public.post("/api/memes/vote", json={"winner_id": winner, "loser_id": loser, "voter_id": voter})


def test_vote_moves_the_ranking_and_counts_once_per_device():
    assert vote("seed-bike-tall", "seed-hack-3am").json() == {"counted": True}
    assert vote("seed-hack-3am", "seed-bike-tall").json() == {"counted": False}
    assert vote("seed-bike-tall", "seed-hack-3am", "device-0002").json() == {"counted": True}

    board = public.get("/api/memes").json()
    assert board["votes"] == 2
    assert board["memes"][0]["id"] == "seed-bike-tall"
    assert board["memes"][0]["wins"] == 2 and board["memes"][0]["rating"] > 1000
    assert board["last_duel"]["winner"] == "seed-bike-tall"


@pytest.mark.parametrize(("winner", "loser"), [("seed-bike-tall", "seed-bike-tall"), ("nope", "seed-bike-tall")])
def test_invalid_votes(winner, loser):
    assert vote(winner, loser).status_code == 404


def test_votes_at_the_same_time_are_not_lost():
    public.get("/api/memes")
    with ThreadPoolExecutor(8) as pool:
        results = list(
            pool.map(lambda i: voting_service.vote("seed-hack-demo", "seed-hack-wifi", f"voter-{i:04}"), range(40))
        )
    assert results == [True] * 40
    board = {m["id"]: m for m in public.get("/api/memes").json()["memes"]}
    assert board["seed-hack-demo"]["wins"] == 40 and board["seed-hack-wifi"]["duels"] == 40
    # Elo is zero-sum: lost updates would break this
    assert board["seed-hack-demo"]["rating"] + board["seed-hack-wifi"]["rating"] == pytest.approx(2000, abs=0.2)


# ---------- compliments ----------


def send(text="Your code reviews are kind."):
    return public.post("/api/compliments", json={"text": text})


def test_compliment_is_hidden_until_approved():
    assert send().status_code == 201
    assert public.get("/api/compliments").json() == {"total": 0, "items": []}
    entry = admin.get("/api/admin/compliments").json()[0]
    approved = admin.post(f"/api/admin/compliments/{entry['id']}/approve", json={"text": "Kind  reviews!"})
    assert approved.status_code == 200
    board = public.get("/api/compliments").json()
    assert board["total"] == 1 and board["items"][0]["text"] == "Kind reviews!"
    admin.delete(f"/api/admin/compliments/{entry['id']}")
    assert public.get("/api/compliments").json()["total"] == 0


@pytest.mark.parametrize("text", ["", "  a ", "x" * 161])
def test_invalid_compliment(text):
    assert send(text).status_code == 422


def test_rate_limit():
    codes = [send().status_code for _ in range(31)]
    assert codes == [201] * 30 + [429]


# ---------- coffee ----------


def test_coffee_counts_and_can_be_taken_back():
    public.post("/api/coffee")
    stats = public.post("/api/coffee").json()
    assert stats["total"] == 2 and sum(stats["hours"]) == 2
    assert admin.delete("/api/admin/coffee/latest").json()["total"] == 1


# ---------- quest desk ----------


def test_desk_changes_texts_and_pauses_challenges():
    admin.patch("/api/admin/challenges/coffee", json={"paused": True})
    admin.patch("/api/admin/challenges/memes", json={"title": "Best meme tonight"})
    state = public.get("/api/challenges").json()
    assert state["coffee"]["paused"] and state["memes"]["title"] == "Best meme tonight"
    assert public.post("/api/coffee").status_code == 409
    assert send().status_code == 201

    admin.patch("/api/admin/challenges/memes", json={"paused": True})
    assert upload(public).status_code == 409
    assert vote("seed-bike-tall", "seed-hack-3am").status_code == 409
    rate_limit.reset()


def test_public_app_has_no_admin_routes():
    schema = admin_app.openapi()["paths"]
    admin_paths = [(m, p) for p, ops in schema.items() for m in ops if p.startswith("/api/admin")]
    assert len(admin_paths) >= 12
    for method, path in admin_paths:
        response = public.request(method.upper(), path.replace("{", "").replace("}", ""), headers=DESK)
        assert response.status_code in (404, 405), (method, path)


@pytest.mark.parametrize(("old", "new"), [("/", "/screen"), ("/wall", "/screen"), ("/c/coffee", "/coffee")])
def test_old_addresses_forward(old, new):
    response = public.get(old, follow_redirects=False)
    assert (response.status_code, response.headers["location"]) == (307, new)


def test_openapi_file_is_up_to_date():
    """Fails after route or model changes: run `npm run api:generate` in frontend/."""
    import json
    from pathlib import Path

    from app.main import app

    stored = json.loads((Path(__file__).parents[1] / "openapi.json").read_text())
    assert stored == app.openapi()


def test_visitor_uploads_can_be_switched_off():
    assert public.get("/api/challenges").json()["memes"]["visitor_uploads"] is True
    admin.patch("/api/admin/challenges/memes", json={"visitor_uploads": False})
    assert upload(public).status_code == 403
    assert upload(admin, "/api/admin/memes", headers=DESK).status_code == 201  # the team still can
    assert vote("seed-bike-tall", "seed-hack-3am").status_code == 200
    assert public.get("/api/challenges").json()["memes"]["paused"] is False

from fastapi.testclient import TestClient

from app.features.memes.services import meme_service
from app.main import app

client = TestClient(app)


def test_public_board_shows_no_titles() -> None:
    meme_service.add("Max from table 7", "b" * 32 + ".jpg", "approved")
    board = client.get("/api/memes").json()
    assert board["memes"] and all(m["title"] == "" for m in board["memes"])
    # the desk still has them
    assert any(m.title == "Max from table 7" for m in meme_service.all_for_admin())

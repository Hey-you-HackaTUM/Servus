import sys
from pathlib import Path

from app.features.coffee.services import coffee_service
from app.features.compliments.repositories import compliment_repository
from app.features.compliments.services import compliment_service
from app.features.memes.services import meme_service, voting_service
from app.features.tags.services import tag_service

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from reset_live import reset


def test_fresh_start_keeps_uploads_and_stickers() -> None:
    mine = meme_service.add("From Discord", "a" * 32 + ".jpg", "approved")
    voting_service.vote(mine.id, "seed-hack-3am", "device-0001")
    coffee_service.add()
    compliment_service.add("Nice work")
    tag_service.add_scan("COFFEE")

    reset(remove_starter_memes=True)

    board = meme_service.board()
    assert board.votes == 0 and board.last_duel is None
    assert [(m.id, m.rating, m.duels) for m in board.memes] == [(mine.id, 1000, 0)]
    assert coffee_service.stats().total == 0
    assert compliment_service.board().total == 0 and compliment_repository.count("pending") == 0
    assert tag_service.get_tag("COFFEE").scans == 0 and tag_service.get_tag("MEME") is not None


def test_voting_works_again_after_a_fresh_start() -> None:
    assert voting_service.vote("seed-hack-demo", "seed-hack-3am", "device-0001")
    reset()
    assert voting_service.vote("seed-hack-demo", "seed-hack-3am", "device-0001")
    assert meme_service.board().votes == 1

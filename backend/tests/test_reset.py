import sys
from pathlib import Path

from app.features.coffee import service as coffee
from app.features.compliments import repository as compliments_repo
from app.features.compliments import service as compliments
from app.features.memes import service as memes
from app.features.memes import voting
from app.features.tags import service as tags

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from reset_live import reset


def test_fresh_start_keeps_uploads_and_stickers() -> None:
    mine = memes.add("From Discord", "a" * 32 + ".jpg", "approved")
    voting.vote(mine.id, "seed-hack-3am", "device-0001")
    coffee.add()
    compliments.add("Nice work")
    tags.add_scan("COFFEE")

    reset(remove_starter_memes=True)

    board = memes.board()
    assert board.votes == 0 and board.last_duel is None
    assert [(m.id, m.rating, m.duels) for m in board.memes] == [(mine.id, 1000, 0)]
    assert coffee.stats().total == 0
    assert compliments.board().total == 0 and compliments_repo.count("pending") == 0
    assert tags.get_tag("COFFEE").scans == 0 and tags.get_tag("MEME") is not None


def test_voting_works_again_after_a_fresh_start() -> None:
    assert voting.vote("seed-hack-demo", "seed-hack-3am", "device-0001")
    reset()
    assert voting.vote("seed-hack-demo", "seed-hack-3am", "device-0001")
    assert memes.board().votes == 1

"""Meme battle: people tap the funnier of two memes, an Elo score ranks them."""

from functools import partial
from pathlib import Path

from app.errors import NotFound
from app.helpers import now_ms
from app.models.common import Status
from app.models.meme import MemeRecord, Scoreboard
from app.models.review import Submission
from app.repositories import memes as memes_repo
from app.services import challenges, elo, media

MAX_PENDING = 100
VOTE_MEMORY_SECONDS = 3 * 24 * 3600

# Starter memes shipped with the frontend (frontend/public/memes), added once.
SEEDS = [
    ("hack-coffee", "My only teammate still awake"),
    ("hack-3am", "My code at 3 AM"),
    ("hack-demo", "Demo in 5 minutes"),
    ("hack-wifi", "1 bar, 1000 people"),
    ("hack-sleep", "Sleep: not packed"),
    ("u6-landscape", "When the U6 is on time"),
    ("stairs-portrait", "Me, taking the stairs"),
    ("wiesn-wide", "September. We call it Oktoberfest"),
    ("bike-tall", "Munich cyclists in the rain"),
    ("brezn-4x5", "Breakfast, but make it a knot"),
]


def seed() -> None:
    """Adds the starter memes to an empty database. Deleted ones don't come back."""
    if not memes_repo.mark_seeded():
        return
    memes_repo.add(
        [
            MemeRecord(
                id=f"seed-{name}",
                title=title,
                image=f"/memes/{name}.jpg",
                status="approved",
                created_at=now_ms() + index,
            )
            for index, (name, title) in enumerate(SEEDS)
        ]
    )


def _all() -> list[MemeRecord]:
    seed()
    return memes_repo.find_all()


def board() -> Scoreboard:
    """Approved memes, best first."""
    approved = [meme for meme in _all() if meme.status == "approved"]
    approved.sort(key=lambda meme: (-round(meme.rating, 1), meme.created_at))
    return Scoreboard(memes=approved, votes=memes_repo.votes(), last_duel=memes_repo.last_duel())


def all_for_admin() -> list[MemeRecord]:
    """Every meme whatever its status, newest first."""
    return sorted(_all(), key=lambda meme: -meme.created_at)


def pending_count() -> int:
    return sum(1 for meme in _all() if meme.status == "pending")


def require(meme_id: str) -> MemeRecord:
    meme = memes_repo.find(meme_id)
    if meme is None:
        raise NotFound("Meme not found")
    return meme


def add(title: str, image: str, status: Status) -> MemeRecord:
    seed()
    meme = MemeRecord(id=memes_repo.next_id(), title=title, image=image, status=status, created_at=now_ms())
    memes_repo.add([meme])
    return meme


def update(meme_id: str, title: str | None = None, status: Status | None = None) -> MemeRecord:
    """Changes the given fields; None leaves a field as it is."""
    require(meme_id)
    memes_repo.update(meme_id, title, status)
    return require(meme_id)


def delete(meme_id: str) -> None:
    meme = require(meme_id)
    memes_repo.delete(meme_id)
    media.remove(meme.image)


def public_picture(name: str) -> Path:
    """The file of an uploaded picture, only once its meme is approved."""
    path = media.path_of(name)
    if path is None or not any(meme.image == name and meme.status == "approved" for meme in _all()):
        raise NotFound("Picture not found")
    return path


# ---------- for the review (see moderation.Reviewable) ----------


def _submission(meme: MemeRecord) -> Submission:
    return Submission(meme.id, meme.title, meme.status, meme.created_at, meme.image)


def submission(meme_id: str) -> Submission | None:
    meme = memes_repo.find(meme_id)
    return _submission(meme) if meme else None


def submissions() -> list[Submission]:
    """Everything the quest desk reviews: memes that people or the team uploaded, newest first.
    The starter memes are not among them."""
    return [_submission(meme) for meme in all_for_admin() if not meme.id.startswith("seed-")]


def set_status(meme_id: str, status: Status, title: str | None = None) -> bool:
    """Moves a meme to `status`, optionally with a new title. False if it is gone."""
    if not memes_repo.exists(meme_id):
        return False
    memes_repo.update(meme_id, title, status)
    return True


# ---------- voting ----------


def vote(winner_id: str, loser_id: str, voter_id: str) -> bool:
    """Counts a vote. False: this device already voted on this pair."""
    challenges.ensure_active("memes")
    standings = _standings(winner_id, loser_id)
    if not memes_repo.remember_vote(voter_id, winner_id, loser_id, VOTE_MEMORY_SECONDS):
        return False
    duel = memes_repo.record_duel(winner_id, loser_id, partial(elo.settle, winner_id, loser_id, standings=standings))
    if duel is None:  # deleted in the meantime
        raise NotFound("Meme not found")
    return True


def _standings(winner_id: str, loser_id: str) -> dict[str, float]:
    """The ratings of all approved memes. Both memes of the duel must be among them."""
    ratings = {meme.id: meme.rating for meme in _all() if meme.status == "approved"}
    if winner_id == loser_id or winner_id not in ratings or loser_id not in ratings:
        raise NotFound("Meme not found")
    return ratings

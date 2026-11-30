"""The memes of the meme battle: starter memes, uploads, the board. Votes are counted in voting_service.py."""

from pathlib import Path

from app.features.memes.models import MemeRecord, Scoreboard
from app.features.memes.repositories import meme_repository
from app.infrastructure import media
from app.shared.errors import NotFound
from app.shared.helpers import now_ms
from app.shared.models import Status, Submission

MAX_PENDING = 100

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
    if not meme_repository.mark_seeded():
        return
    meme_repository.add(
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
    return meme_repository.find_all()


def approved() -> list[MemeRecord]:
    """The memes that are public and take part in the battle."""
    return [meme for meme in _all() if meme.status == "approved"]


def board() -> Scoreboard:
    """Approved memes, best first."""
    best_first = sorted(approved(), key=lambda meme: (-round(meme.rating, 1), meme.created_at))
    return Scoreboard(memes=best_first, votes=meme_repository.votes(), last_duel=meme_repository.last_duel())


def all_for_admin() -> list[MemeRecord]:
    """Every meme whatever its status, newest first."""
    return sorted(_all(), key=lambda meme: -meme.created_at)


def pending_count() -> int:
    return sum(1 for meme in _all() if meme.status == "pending")


def require(meme_id: str) -> MemeRecord:
    meme = meme_repository.find(meme_id)
    if meme is None:
        raise NotFound("Meme not found")
    return meme


def add(title: str, image: str, status: Status) -> MemeRecord:
    seed()
    meme = MemeRecord(id=meme_repository.next_id(), title=title, image=image, status=status, created_at=now_ms())
    meme_repository.add([meme])
    return meme


def update(meme_id: str, title: str | None = None, status: Status | None = None) -> MemeRecord:
    """Changes the given fields; None leaves a field as it is."""
    require(meme_id)
    meme_repository.update(meme_id, title, status)
    return require(meme_id)


def delete(meme_id: str) -> None:
    meme = require(meme_id)
    meme_repository.delete(meme_id)
    media.remove(meme.image)


def public_picture(name: str) -> Path:
    """The file of an uploaded picture, only once its meme is approved."""
    path = media.path_of(name)
    if path is None or not any(meme.image == name and meme.status == "approved" for meme in _all()):
        raise NotFound("Picture not found")
    return path


# ---------- for the review (see features/moderation/services/reviewable.py) ----------


def _submission(meme: MemeRecord) -> Submission:
    return Submission(meme.id, meme.title, meme.status, meme.created_at, meme.image)


def submission(meme_id: str) -> Submission | None:
    meme = meme_repository.find(meme_id)
    return _submission(meme) if meme else None


def submissions() -> list[Submission]:
    """Everything the quest desk reviews: memes that people or the team uploaded, newest first.
    The starter memes are not among them."""
    return [_submission(meme) for meme in all_for_admin() if not meme.id.startswith("seed-")]


def set_status(meme_id: str, status: Status, title: str | None = None) -> bool:
    """Moves a meme to `status`, optionally with a new title. False if it is gone."""
    if not meme_repository.exists(meme_id):
        return False
    meme_repository.update(meme_id, title, status)
    return True

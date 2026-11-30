"""Compliment board. Free text is only public after it was approved."""

from app.errors import NotFound, QueueFull
from app.models.common import Status
from app.models.compliment import ComplimentRecord, ComplimentWall
from app.models.review import Submission
from app.repositories import compliments as compliments_repo

MAX_PENDING = 300
BOARD_LIMIT = 60
DESK_LIMIT = 200  # approved and rejected compliments the quest desk lists


def board() -> ComplimentWall:
    return ComplimentWall(
        total=compliments_repo.count("approved"), items=compliments_repo.newest("approved", BOARD_LIMIT)
    )


def all_for_admin() -> list[ComplimentRecord]:
    return compliments_repo.newest("pending", MAX_PENDING) + compliments_repo.newest("approved", DESK_LIMIT)


# ---------- for the review (see moderation.Reviewable) ----------


def _submission(compliment: ComplimentRecord) -> Submission:
    return Submission(compliment.id, compliment.text, compliment.status, compliment.created_at)


def submission(compliment_id: str) -> Submission | None:
    compliment = compliments_repo.find(compliment_id)
    return _submission(compliment) if compliment else None


def submissions() -> list[Submission]:
    """Everything the quest desk reviews: waiting, approved and rejected compliments."""
    listed = all_for_admin() + compliments_repo.newest("rejected", DESK_LIMIT)
    return [_submission(compliment) for compliment in listed]


def add(text: str) -> ComplimentRecord:
    """Stores a compliment for review."""
    if compliments_repo.count("pending") >= MAX_PENDING:
        raise QueueFull("The review queue is full. Try again later.")
    return compliments_repo.add(text)


def set_status(compliment_id: str, status: Status, text: str | None = None) -> bool:
    """Moves a compliment to `status`, optionally with a corrected text. False if it is gone."""
    compliment = compliments_repo.find(compliment_id)
    if compliment is None:
        return False
    compliments_repo.set_status(compliment, status, text)
    return True


def delete(compliment_id: str) -> None:
    if not compliments_repo.delete(compliment_id):
        raise NotFound("Compliment not found")

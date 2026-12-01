"""Compliment board. Free text is only public after it was approved."""

from app.features.compliments.models import ComplimentRecord, ComplimentWall
from app.features.compliments.repositories import compliment_repository
from app.shared.errors import NotFound, QueueFull
from app.shared.models import Status, Submission

MAX_PENDING = 300
BOARD_LIMIT = 60
DESK_LIMIT = 200  # approved and rejected compliments the quest desk lists


def board() -> ComplimentWall:
    return ComplimentWall(
        total=compliment_repository.count("approved"), items=compliment_repository.newest("approved", BOARD_LIMIT)
    )


def all_for_admin() -> list[ComplimentRecord]:
    return compliment_repository.newest("pending", MAX_PENDING) + compliment_repository.newest("approved", DESK_LIMIT)


# ---------- for the review (see features/moderation/services/reviewable.py) ----------


def _submission(compliment: ComplimentRecord) -> Submission:
    return Submission(compliment.id, compliment.text, compliment.status, compliment.created_at)


def submission(compliment_id: str) -> Submission | None:
    compliment = compliment_repository.find(compliment_id)
    return _submission(compliment) if compliment else None


def submissions() -> list[Submission]:
    """Everything the quest desk reviews: waiting, approved and rejected compliments."""
    listed = all_for_admin() + compliment_repository.newest("rejected", DESK_LIMIT)
    return [_submission(compliment) for compliment in listed]


def add(text: str) -> ComplimentRecord:
    """Stores a compliment for review."""
    if compliment_repository.count("pending") >= MAX_PENDING:
        raise QueueFull("The review queue is full. Try again later.")
    return compliment_repository.add(text)


def set_status(compliment_id: str, status: Status, text: str | None = None) -> bool:
    """Moves a compliment to `status`, optionally with a corrected text. False if it is gone."""
    compliment = compliment_repository.find(compliment_id)
    if compliment is None:
        return False
    compliment_repository.set_status(compliment, status, text)
    return True


def delete(compliment_id: str) -> None:
    if not compliment_repository.delete(compliment_id):
        raise NotFound("Compliment not found")

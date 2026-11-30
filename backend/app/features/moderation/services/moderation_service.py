"""Review of submissions: who decided what and why.

Every submission is queued for the AI check (see ai_review_service.py). Each verdict and each decision
by the team is logged, so city staff can see everything and step in at any time. A decision by
a person always wins: the AI never changes an item that a person has decided.
"""

import logging

from app.config import settings
from app.features.compliments.services import compliment_service
from app.features.memes.services import meme_service
from app.features.moderation.models import (
    Actor,
    AiSetup,
    Kind,
    Mode,
    ReviewedItem,
    ReviewOverview,
)
from app.features.moderation.repositories import review_repository
from app.features.moderation.services import ai_check_service
from app.features.moderation.services.reviewable import Reviewable
from app.shared.errors import NotFound
from app.shared.helpers import now_ms
from app.shared.models import Status, Submission

log = logging.getLogger(__name__)


# A new kind of submission needs a service module with the functions of Reviewable and an entry here.
KINDS: dict[Kind, Reviewable] = {"compliment": compliment_service, "meme": meme_service}


# ---------- settings ----------


def set_mode(value: Mode) -> None:
    review_repository.set_mode(value)


def ai_status() -> AiSetup:
    return AiSetup(enabled=ai_check_service.enabled(), mode=review_repository.mode(), model=settings.moderation_model)


# ---------- what people do ----------


def submitted(kind: Kind, item_id: str, by: Actor = "visitor") -> None:
    """A new submission: log it and, for visitors, queue the AI check."""
    review_repository.log(kind, item_id, by, "submitted")
    if by == "visitor" and ai_check_service.enabled():
        review_repository.enqueue(kind, item_id)


def decide(kind: Kind, item_id: str, status: Status, text: str | None = None) -> None:
    """A decision by the team. Rejected items stay visible in the quest desk."""
    submission = KINDS[kind].submission(item_id)
    if submission is None:
        raise NotFound("Not found")
    # marked before the change, so a running AI check cannot override it
    review_repository.team_decided(kind, item_id, now_ms())
    KINDS[kind].set_status(item_id, status, text)
    edited = text is not None and text != submission.text
    review_repository.log(kind, item_id, "team", status, "text edited" if edited else "")


def recheck(kind: Kind, item_id: str) -> None:
    """Asks the AI again. The advice is stored; a decision by the team stays as it is."""
    if KINDS[kind].submission(item_id) is None:
        raise NotFound("Not found")
    review_repository.log(kind, item_id, "team", "asked the AI to check again")
    review_repository.enqueue(kind, item_id)


# ---------- what the quest desk sees ----------


def overview() -> ReviewOverview:
    """Everything submitted, newest first, with the AI's advice and the history of each item."""
    items = [_reviewed(kind, submission) for kind, source in KINDS.items() for submission in source.submissions()]
    items.sort(key=lambda item: -item.created_at)
    return ReviewOverview(ai=ai_status(), items=items)


def _reviewed(kind: Kind, submission: Submission) -> ReviewedItem:
    return ReviewedItem(
        kind=kind,
        id=submission.id,
        text=submission.text,
        image=submission.image,
        status=submission.status,
        created_at=submission.created_at,
        review=review_repository.find(kind, submission.id),
        history=review_repository.history(kind, submission.id),
    )

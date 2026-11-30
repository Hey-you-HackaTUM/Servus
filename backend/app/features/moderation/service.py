"""Review of submissions: who decided what and why.

Every submission is queued for the AI check (see ai_review.py next to this file). Each verdict and each decision
by the team is logged, so city staff can see everything and step in at any time. A decision by
a person always wins: the AI never changes an item that a person has decided.
"""

import logging
from typing import Protocol

from app.config import settings
from app.features.compliments import service as compliments
from app.features.memes import service as memes
from app.features.moderation import ai_check
from app.features.moderation import repository as reviews
from app.features.moderation.models import (
    Actor,
    AiSetup,
    Kind,
    Mode,
    ReviewedItem,
    ReviewOverview,
)
from app.shared.errors import NotFound
from app.shared.helpers import now_ms
from app.shared.models import Status, Submission

log = logging.getLogger(__name__)


class Reviewable(Protocol):
    """A kind of submission, as the review sees it. The service module of each kind provides
    these three functions, so nothing below has to know whether it handles a compliment or a meme."""

    def submission(self, item_id: str, /) -> Submission | None: ...
    def submissions(self) -> list[Submission]: ...
    def set_status(self, item_id: str, status: Status, text: str | None = None, /) -> bool: ...


# A new kind of submission needs a module with these functions and an entry here.
KINDS: dict[Kind, Reviewable] = {"compliment": compliments, "meme": memes}


# ---------- settings ----------


def set_mode(value: Mode) -> None:
    reviews.set_mode(value)


def ai_status() -> AiSetup:
    return AiSetup(enabled=ai_check.enabled(), mode=reviews.mode(), model=settings.moderation_model)


# ---------- what people do ----------


def submitted(kind: Kind, item_id: str, by: Actor = "visitor") -> None:
    """A new submission: log it and, for visitors, queue the AI check."""
    reviews.log(kind, item_id, by, "submitted")
    if by == "visitor" and ai_check.enabled():
        reviews.enqueue(kind, item_id)


def decide(kind: Kind, item_id: str, status: Status, text: str | None = None) -> None:
    """A decision by the team. Rejected items stay visible in the quest desk."""
    submission = KINDS[kind].submission(item_id)
    if submission is None:
        raise NotFound("Not found")
    # marked before the change, so a running AI check cannot override it
    reviews.team_decided(kind, item_id, now_ms())
    KINDS[kind].set_status(item_id, status, text)
    edited = text is not None and text != submission.text
    reviews.log(kind, item_id, "team", status, "text edited" if edited else "")


def recheck(kind: Kind, item_id: str) -> None:
    """Asks the AI again. The advice is stored; a decision by the team stays as it is."""
    if KINDS[kind].submission(item_id) is None:
        raise NotFound("Not found")
    reviews.log(kind, item_id, "team", "asked the AI to check again")
    reviews.enqueue(kind, item_id)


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
        review=reviews.find(kind, submission.id),
        history=reviews.history(kind, submission.id),
    )

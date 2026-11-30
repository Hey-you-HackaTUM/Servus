"""Review of submissions: who decided what and why.

Every submission is queued for the AI check. Each verdict and each decision by the team is
logged, so city staff can see everything and step in at any time. A decision by a person
always wins: the AI never changes an item that a person has decided.
"""

import logging
import threading
from typing import Protocol, cast

from app.config import settings
from app.errors import NotFound
from app.helpers import now_ms
from app.models.common import Status
from app.models.review import (
    Actor,
    AiAdvice,
    AiSetup,
    HistoryEntry,
    Kind,
    Mode,
    ReviewedItem,
    ReviewOverview,
    Submission,
)
from app.repositories import reviews
from app.services import ai_check, compliments, media, memes

log = logging.getLogger(__name__)


class Reviewable(Protocol):
    """A kind of submission, as the review sees it. The service module of each kind provides
    these three functions, so nothing below has to know whether it handles a compliment or a meme."""

    def submission(self, item_id: str, /) -> Submission | None: ...
    def submissions(self) -> list[Submission]: ...
    def set_status(self, item_id: str, status: Status, text: str | None = None, /) -> bool: ...


# A new kind of submission needs a module with these functions and an entry here.
KINDS: dict[Kind, Reviewable] = {"compliment": compliments, "meme": memes}


def _log(kind: Kind, item_id: str, by: Actor, action: str, note: str = "") -> None:
    reviews.log(kind, item_id, HistoryEntry(at=now_ms(), by=by, action=action, note=note))


# ---------- settings ----------


def set_mode(value: Mode) -> None:
    reviews.set_mode(value)


def ai_status() -> AiSetup:
    return AiSetup(enabled=ai_check.enabled(), mode=reviews.mode(), model=settings.moderation_model)


# ---------- what people do ----------


def submitted(kind: Kind, item_id: str, by: Actor = "visitor") -> None:
    """A new submission: log it and, for visitors, queue the AI check."""
    _log(kind, item_id, by, "submitted")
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
    _log(kind, item_id, "team", status, "text edited" if edited else "")


def recheck(kind: Kind, item_id: str) -> None:
    """Asks the AI again. The advice is stored; a decision by the team stays as it is."""
    if KINDS[kind].submission(item_id) is None:
        raise NotFound("Not found")
    _log(kind, item_id, "team", "asked the AI to check again")
    reviews.enqueue(kind, item_id)


# ---------- the AI check ----------


def process(kind: Kind, item_id: str) -> None:
    """Runs the AI check for one item and applies the result where that is allowed."""
    submission = KINDS[kind].submission(item_id)
    if submission is None:
        return
    verdict = _assess(kind, submission)
    if KINDS[kind].submission(item_id) is None:  # deleted while the AI was looking
        return
    reviews.ai_advised(kind, item_id, _advice(verdict))
    _log(kind, item_id, "ai", f"advised: {verdict.decision}", verdict.reason)
    if _ai_may_decide(kind, item_id, verdict):
        status: Status = "approved" if verdict.decision == "approve" else "rejected"
        reviews.ai_decided(kind, item_id, now_ms())
        KINDS[kind].set_status(item_id, status)
        _log(kind, item_id, "ai", status)


def _assess(kind: Kind, submission: Submission) -> ai_check.Verdict:
    if submission.image is None:  # text only
        return ai_check.check(kind, submission.text)
    path = media.path_of(submission.image)
    if path is None:
        return ai_check.Verdict(decision="unsure", category="unavailable", reason="Picture not found.")
    return ai_check.check(kind, submission.text, path.read_bytes())


def _advice(verdict: ai_check.Verdict) -> AiAdvice:
    return AiAdvice(
        decision=verdict.decision,
        category=verdict.category,
        reason=verdict.reason,
        model=f"{settings.moderation_model} · rules {ai_check.POLICY_VERSION}",
        checked_at=now_ms(),
    )


def _ai_may_decide(kind: Kind, item_id: str, verdict: ai_check.Verdict) -> bool:
    """Only clear cases, only in automatic mode, and never after a person has decided."""
    submission = KINDS[kind].submission(item_id)
    clear = verdict.decision in ("approve", "reject")
    still_open = not reviews.is_decided(kind, item_id) and submission is not None and submission.status == "pending"
    return clear and still_open and reviews.mode() == "auto"


def process_next() -> bool:
    """Takes one job from the queue. False if there was none."""
    job = reviews.take_job()
    if job is None:
        return False
    kind, item_id = job.split(":", 1)
    try:
        process(cast(Kind, kind), item_id)
    except Exception:
        # back into the queue, so the item doesn't stay "checking" until the next restart
        reviews.put_job_back(job)
        raise
    reviews.finish_job(job)
    return True


def _work(stop: threading.Event, ready: threading.Event, recover: bool) -> None:
    while not stop.is_set():
        try:
            if recover:
                # Only one worker does this, before any worker takes a job. Otherwise a
                # job that another worker is busy with would be checked a second time.
                reviews.requeue_unfinished()
                recover = False
                ready.set()
            if not ready.wait(1):
                continue
            if not process_next():
                stop.wait(1)  # nothing to do
        except Exception:  # database briefly away: try again, never die
            log.exception("Moderation worker")
            stop.wait(5)


def start_workers(count: int = 2) -> threading.Event:
    stop, ready = threading.Event(), threading.Event()
    for number in range(count):
        threading.Thread(
            target=_work, args=(stop, ready, number == 0), name=f"moderation-{number}", daemon=True
        ).start()
    return stop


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

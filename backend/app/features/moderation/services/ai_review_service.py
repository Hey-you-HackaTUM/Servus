"""The automatic part of the review: the AI check of queued submissions.

Workers take one item after the other from the queue, ask the AI (ai_check_service.py) and store its
advice. In automatic mode a clear verdict is applied at once; everything else waits for a
person. The AI never changes an item that a person has decided.
"""

import logging
import threading
from typing import cast

from app.config import settings
from app.features.moderation.models import AiAdvice, Kind, Verdict
from app.features.moderation.repositories import review_repository
from app.features.moderation.services import ai_check_service, moderation_service
from app.infrastructure import media
from app.shared.helpers import now_ms
from app.shared.models import Status, Submission

log = logging.getLogger(__name__)


def process(kind: Kind, item_id: str) -> None:
    """Runs the AI check for one item and applies the result where that is allowed."""
    submission = moderation_service.KINDS[kind].submission(item_id)
    if submission is None:
        return
    verdict = _assess(kind, submission)
    if moderation_service.KINDS[kind].submission(item_id) is None:  # deleted while the AI was looking
        return
    review_repository.ai_advised(kind, item_id, _advice(verdict))
    review_repository.log(kind, item_id, "ai", f"advised: {verdict.decision}", verdict.reason)
    if _ai_may_decide(kind, item_id, verdict):
        status: Status = "approved" if verdict.decision == "approve" else "rejected"
        review_repository.ai_decided(kind, item_id, now_ms())
        moderation_service.KINDS[kind].set_status(item_id, status)
        review_repository.log(kind, item_id, "ai", status)


def _assess(kind: Kind, submission: Submission) -> Verdict:
    if submission.image is None:  # text only
        return ai_check_service.check(kind, submission.text)
    path = media.path_of(submission.image)
    if path is None:
        return Verdict(decision="unsure", category="unavailable", reason="Picture not found.")
    return ai_check_service.check(kind, submission.text, path.read_bytes())


def _advice(verdict: Verdict) -> AiAdvice:
    return AiAdvice(
        decision=verdict.decision,
        category=verdict.category,
        reason=verdict.reason,
        model=f"{settings.moderation_model} · rules {ai_check_service.POLICY_VERSION}",
        checked_at=now_ms(),
    )


def _ai_may_decide(kind: Kind, item_id: str, verdict: Verdict) -> bool:
    """Only clear cases, only in automatic mode, and never after a person has decided."""
    submission = moderation_service.KINDS[kind].submission(item_id)
    clear = verdict.decision in ("approve", "reject")
    still_open = (
        not review_repository.is_decided(kind, item_id) and submission is not None and submission.status == "pending"
    )
    return clear and still_open and review_repository.mode() == "auto"


def process_next() -> bool:
    """Takes one job from the queue. False if there was none."""
    job = review_repository.take_job()
    if job is None:
        return False
    kind, item_id = job.split(":", 1)
    try:
        process(cast(Kind, kind), item_id)
    except Exception:
        # back into the queue, so the item doesn't stay "checking" until the next restart
        review_repository.put_job_back(job)
        raise
    review_repository.finish_job(job)
    return True


def _work(stop: threading.Event, ready: threading.Event, recover: bool) -> None:
    while not stop.is_set():
        try:
            if recover:
                # Only one worker does this, before any worker takes a job. Otherwise a
                # job that another worker is busy with would be checked a second time.
                review_repository.requeue_unfinished()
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

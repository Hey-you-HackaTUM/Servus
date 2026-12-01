"""What happens when someone hands something in, changes it or takes it away.

These use cases tie the content (memes, compliments) to its review: every submission is logged
and queued for the check, and deleting something for good removes its history too.
"""

from app.features.challenges.services import challenge_service
from app.features.compliments.services import compliment_service
from app.features.memes.models import MemeRecord
from app.features.memes.services import meme_service
from app.features.moderation.repositories import review_repository
from app.features.moderation.services import moderation_service
from app.shared.errors import NotFound, QueueFull, UploadsClosed
from app.shared.models import Status

# ---------- memes ----------


def ensure_meme_uploads_open() -> None:
    """Checked before the picture is read, so a closed or full challenge stores nothing."""
    challenge_service.ensure_active("memes")
    if not challenge_service.get("memes").visitor_uploads:
        raise UploadsClosed("Uploads are closed for this challenge.")
    if meme_service.pending_count() >= meme_service.MAX_PENDING:
        raise QueueFull("The review queue is full. Try again later.")


def submit_meme(image: str) -> None:
    """A visitor's meme: not public until it passed the review."""
    # Titles are not used for now: they could carry names.
    meme = meme_service.add("", image, "pending")
    moderation_service.submitted("meme", meme.id)


def add_team_meme(title: str, image: str) -> MemeRecord:
    """Memes added by the team are live right away."""
    meme = meme_service.add(title, image, "approved")
    moderation_service.submitted("meme", meme.id, by="team")
    return meme


def edit_meme(meme_id: str, title: str | None, status: Status | None) -> MemeRecord:
    """Changes title and/or status. Approving or rejecting counts as a decision by the team."""
    meme_service.require(meme_id)
    if status in ("approved", "rejected"):
        moderation_service.decide("meme", meme_id, status)
    return meme_service.update(meme_id, title, status)


def remove_meme(meme_id: str) -> None:
    meme_service.delete(meme_id)
    review_repository.forget("meme", meme_id)


# ---------- compliments ----------


def submit_compliment(text: str) -> None:
    challenge_service.ensure_active("compliments")
    compliment = compliment_service.add(text)
    moderation_service.submitted("compliment", compliment.id)


def approve_compliment(compliment_id: str, text: str) -> None:
    """Publishes a compliment, with the text as the team corrected it."""
    if compliment_service.submission(compliment_id) is None:
        raise NotFound("Compliment not found")
    moderation_service.decide("compliment", compliment_id, "approved", text)


def remove_compliment(compliment_id: str) -> None:
    compliment_service.delete(compliment_id)
    review_repository.forget("compliment", compliment_id)

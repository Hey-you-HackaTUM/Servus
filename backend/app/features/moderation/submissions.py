"""What happens when someone hands something in, changes it or takes it away.

These use cases tie the content (memes, compliments) to its review: every submission is logged
and queued for the check, and deleting something for good removes its history too.
"""

from app.features.challenges import service as challenges
from app.features.compliments import service as compliments
from app.features.memes import service as memes
from app.features.memes.models import MemeRecord
from app.features.moderation import repository as reviews
from app.features.moderation import service as moderation
from app.shared.errors import NotFound, QueueFull, UploadsClosed
from app.shared.models import Status

# ---------- memes ----------


def ensure_meme_uploads_open() -> None:
    """Checked before the picture is read, so a closed or full challenge stores nothing."""
    challenges.ensure_active("memes")
    if not challenges.get("memes").visitor_uploads:
        raise UploadsClosed("Uploads are closed for this challenge.")
    if memes.pending_count() >= memes.MAX_PENDING:
        raise QueueFull("The review queue is full. Try again later.")


def submit_meme(image: str) -> None:
    """A visitor's meme: not public until it passed the review."""
    # Titles are not used for now: they could carry names.
    meme = memes.add("", image, "pending")
    moderation.submitted("meme", meme.id)


def add_team_meme(title: str, image: str) -> MemeRecord:
    """Memes added by the team are live right away."""
    meme = memes.add(title, image, "approved")
    moderation.submitted("meme", meme.id, by="team")
    return meme


def edit_meme(meme_id: str, title: str | None, status: Status | None) -> MemeRecord:
    """Changes title and/or status. Approving or rejecting counts as a decision by the team."""
    memes.require(meme_id)
    if status in ("approved", "rejected"):
        moderation.decide("meme", meme_id, status)
    return memes.update(meme_id, title, status)


def remove_meme(meme_id: str) -> None:
    memes.delete(meme_id)
    reviews.forget("meme", meme_id)


# ---------- compliments ----------


def submit_compliment(text: str) -> None:
    challenges.ensure_active("compliments")
    compliment = compliments.add(text)
    moderation.submitted("compliment", compliment.id)


def approve_compliment(compliment_id: str, text: str) -> None:
    """Publishes a compliment, with the text as the team corrected it."""
    if compliments.submission(compliment_id) is None:
        raise NotFound("Compliment not found")
    moderation.decide("compliment", compliment_id, "approved", text)


def remove_compliment(compliment_id: str) -> None:
    compliments.delete(compliment_id)
    reviews.forget("compliment", compliment_id)

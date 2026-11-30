"""The three challenges: texts and live/paused state, both editable in the quest desk."""

from app.features.challenges.models import DEFAULT_TEXTS, ChallengeRecord, Slug
from app.features.challenges.repositories import challenge_repository
from app.shared.errors import ChallengePaused


def get(slug: Slug) -> ChallengeRecord:
    return challenge_repository.find(slug)


def get_all() -> dict[Slug, ChallengeRecord]:
    return {slug: challenge_repository.find(slug) for slug in DEFAULT_TEXTS}


def update(
    slug: Slug,
    paused: bool | None = None,
    title: str | None = None,
    instruction: str | None = None,
    visitor_uploads: bool | None = None,
) -> ChallengeRecord:
    """Changes the given fields; None leaves a field as it is."""
    challenge_repository.update(slug, paused, title, instruction, visitor_uploads)
    return challenge_repository.find(slug)


def ensure_active(slug: Slug) -> None:
    """A paused challenge takes no votes, taps or submissions."""
    if challenge_repository.is_paused(slug):
        raise ChallengePaused("This challenge is taking a break.")

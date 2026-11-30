"""The three challenges: texts and live/paused state, both editable in the quest desk."""

from app.features.challenges import repository as challenges_repo
from app.features.challenges.models import DEFAULT_TEXTS, ChallengeRecord, Slug
from app.shared.errors import ChallengePaused


def get(slug: Slug) -> ChallengeRecord:
    return challenges_repo.find(slug)


def get_all() -> dict[Slug, ChallengeRecord]:
    return {slug: challenges_repo.find(slug) for slug in DEFAULT_TEXTS}


def update(
    slug: Slug,
    paused: bool | None = None,
    title: str | None = None,
    instruction: str | None = None,
    visitor_uploads: bool | None = None,
) -> ChallengeRecord:
    """Changes the given fields; None leaves a field as it is."""
    challenges_repo.update(slug, paused, title, instruction, visitor_uploads)
    return challenges_repo.find(slug)


def ensure_active(slug: Slug) -> None:
    """A paused challenge takes no votes, taps or submissions."""
    if challenges_repo.is_paused(slug):
        raise ChallengePaused("This challenge is taking a break.")

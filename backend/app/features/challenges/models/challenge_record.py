from dataclasses import dataclass

from app.features.challenges.models.slug import Slug


@dataclass(frozen=True, slots=True)
class ChallengeRecord:
    slug: Slug
    title: str
    instruction: str
    paused: bool
    visitor_uploads: bool  # only used by the meme battle

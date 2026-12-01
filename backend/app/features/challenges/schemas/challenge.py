from pydantic import BaseModel

from app.features.challenges.models import Slug


class Challenge(BaseModel):
    slug: Slug
    title: str
    instruction: str
    paused: bool
    visitor_uploads: bool = True  # only used by the meme battle

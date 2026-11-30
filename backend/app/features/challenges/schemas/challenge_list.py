from pydantic import BaseModel

from app.features.challenges.schemas.challenge import Challenge


class ChallengeList(BaseModel):
    memes: Challenge
    coffee: Challenge
    compliments: Challenge

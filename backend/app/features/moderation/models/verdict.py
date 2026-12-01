from pydantic import BaseModel

from app.features.moderation.models.vocabulary import AiDecision, Category


class Verdict(BaseModel):
    """What the AI says about one submission. A Pydantic model, because the AI's answer is parsed into it."""

    decision: AiDecision
    category: Category
    reason: str

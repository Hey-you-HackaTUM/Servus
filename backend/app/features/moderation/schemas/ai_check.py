from pydantic import BaseModel

from app.features.moderation.models import AiDecision, Category


class AiCheck(BaseModel):
    decision: AiDecision
    category: Category
    reason: str
    model: str
    checked_at: int

from dataclasses import dataclass

from app.features.moderation.models.vocabulary import AiDecision, Category


@dataclass(frozen=True, slots=True)
class AiAdvice:
    decision: AiDecision
    category: Category
    reason: str
    model: str
    checked_at: int

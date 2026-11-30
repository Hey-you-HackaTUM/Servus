"""The challenges themselves: their texts, live or paused, and what the forms may promise."""

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.schemas.challenges import AdminConfig, AiCheckInfo, Challenge, ChallengeList, ChallengeUpdate, Slug
from app.services import challenges, moderation

public = APIRouter(tags=["challenges"])
admin = APIRouter(prefix="/admin", tags=["admin"])


def ensure_active(slug: str) -> None:
    if challenges.is_paused(slug):
        raise HTTPException(409, "This challenge is taking a break.")


@public.get("/ai-check", response_model=AiCheckInfo)
def get_ai_check_info() -> AiCheckInfo:
    """So the forms can say honestly who looks at a submission."""
    status = moderation.ai_status()
    return AiCheckInfo(automatic=status["enabled"] and status["mode"] == "auto", used=status["enabled"])


@public.get("/challenges", response_model=ChallengeList)
def get_challenges() -> dict:
    return challenges.get_all()


@admin.get("/config", response_model=AdminConfig)
def get_admin_config() -> AdminConfig:
    return AdminConfig(public_url=settings.public_url)


@admin.patch("/challenges/{slug}", response_model=Challenge)
def update_challenge(slug: Slug, changes: ChallengeUpdate) -> dict:
    return challenges.update(slug, changes.model_dump())

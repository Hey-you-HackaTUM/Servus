"""Quest desk: everything submitted, with the AI's advice and every decision."""

from typing import Annotated

from fastapi import APIRouter, Header

from app.models.review import Kind
from app.schemas.common import Done
from app.schemas.moderation import Decision, ModerationOverview, ModerationSettings
from app.services import moderation

admin = APIRouter(prefix="/admin", tags=["admin"])


@admin.get("/moderation", response_model=ModerationOverview)
def get_moderation() -> ModerationOverview:
    return ModerationOverview.of(moderation.overview())


@admin.put("/moderation/settings", response_model=ModerationSettings)
def update_moderation_settings(settings_: ModerationSettings) -> ModerationSettings:
    moderation.set_mode(settings_.mode)
    return settings_


@admin.post("/moderation/{kind}/{item_id}/decision", response_model=Done)
def decide_item(kind: Kind, item_id: str, decision: Decision) -> Done:
    # only a compliment can get a corrected text with the decision
    moderation.decide(kind, item_id, decision.status, decision.text if kind == "compliment" else None)
    return Done()


@admin.post("/moderation/{kind}/{item_id}/recheck", response_model=Done)
def recheck_item(kind: Kind, item_id: str, x_quest_desk: Annotated[str, Header()]) -> Done:
    moderation.recheck(kind, item_id)
    return Done()

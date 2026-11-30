"""Quest desk: everything submitted, with the AI's advice and every decision."""

from typing import Annotated

from fastapi import APIRouter, Header, HTTPException

from app.schemas.common import Done
from app.schemas.moderation import Decision, Kind, ModerationOverview, ModerationSettings
from app.services import moderation

admin = APIRouter(prefix="/admin", tags=["admin"])


@admin.get("/moderation", response_model=ModerationOverview)
def get_moderation() -> dict:
    return moderation.overview()


@admin.put("/moderation/settings", response_model=ModerationSettings)
def update_moderation_settings(settings_: ModerationSettings) -> ModerationSettings:
    moderation.set_mode(settings_.mode)
    return settings_


@admin.post("/moderation/{kind}/{item_id}/decision", response_model=Done)
def decide_item(kind: Kind, item_id: str, decision: Decision) -> Done:
    text = decision.text if kind == "compliment" else None
    if not moderation.decide(kind, item_id, decision.status, text):
        raise HTTPException(404, "Not found")
    return Done()


@admin.post("/moderation/{kind}/{item_id}/recheck", response_model=Done)
def recheck_item(kind: Kind, item_id: str, x_quest_desk: Annotated[str, Header()]) -> Done:
    if not moderation.recheck(kind, item_id):
        raise HTTPException(404, "Not found")
    return Done()

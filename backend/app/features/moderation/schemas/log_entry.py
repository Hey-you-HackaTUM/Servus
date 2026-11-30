from pydantic import BaseModel

from app.features.moderation.models import Actor


class LogEntry(BaseModel):
    at: int
    by: Actor
    action: str
    note: str = ""

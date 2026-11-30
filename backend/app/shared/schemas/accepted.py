from pydantic import BaseModel

from app.shared.models import Status


class Accepted(BaseModel):
    """A submission was stored and waits for review."""

    status: Status

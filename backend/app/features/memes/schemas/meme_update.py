from pydantic import BaseModel, ConfigDict, Field

from app.shared.models import Status
from app.shared.schemas import MAX_TITLE


class MemeUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str | None = Field(default=None, max_length=MAX_TITLE)
    status: Status | None = None

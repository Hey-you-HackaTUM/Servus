from dataclasses import dataclass

from app.shared.models import Status


@dataclass(frozen=True, slots=True)
class ComplimentRecord:
    id: str
    text: str
    status: Status
    created_at: int  # milliseconds since epoch

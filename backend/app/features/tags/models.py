from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class TagRecord:
    """A QR sticker. The id is the printed code, stored upper case."""

    id: str
    quest: str
    label: str
    active: bool
    created_at: int  # milliseconds since epoch
    scans: int
    last_scan: int | None

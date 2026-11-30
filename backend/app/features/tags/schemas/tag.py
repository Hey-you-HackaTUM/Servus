from app.features.tags.schemas.public_tag import PublicTag


class Tag(PublicTag):
    active: bool
    created_at: int  # milliseconds since epoch
    scans: int
    last_scan: int | None

from pydantic import BaseModel


class PublicTag(BaseModel):
    """What a phone learns after scanning: which quest to show. Nothing else."""

    id: str
    quest: str
    label: str
    url: str

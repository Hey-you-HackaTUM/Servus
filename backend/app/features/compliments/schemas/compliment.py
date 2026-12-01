from pydantic import BaseModel


class Compliment(BaseModel):
    id: str
    text: str
    created_at: int

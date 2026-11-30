from pydantic import BaseModel


class CoffeeStats(BaseModel):
    total: int
    hours: list[int]  # cups per hour since the event started, oldest first, never empty

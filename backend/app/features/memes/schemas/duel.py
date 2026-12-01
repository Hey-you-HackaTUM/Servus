from pydantic import BaseModel


class Duel(BaseModel):
    winner: str
    loser: str
    at: int
    rose: int  # places the winner moved up

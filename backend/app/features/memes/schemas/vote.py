from pydantic import BaseModel, Field


class Vote(BaseModel):
    winner_id: str = Field(max_length=32)
    loser_id: str = Field(max_length=32)
    # random id made by the browser, only used to count each pair once per device
    voter_id: str = Field(min_length=8, max_length=64, pattern=r"^[A-Za-z0-9-]+$")

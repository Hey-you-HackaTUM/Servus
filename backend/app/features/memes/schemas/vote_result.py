from pydantic import BaseModel


class VoteResult(BaseModel):
    counted: bool

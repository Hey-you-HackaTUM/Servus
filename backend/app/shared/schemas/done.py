from pydantic import BaseModel


class Done(BaseModel):
    ok: bool = True

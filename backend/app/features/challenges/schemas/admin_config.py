from pydantic import BaseModel


class AdminConfig(BaseModel):
    public_url: str

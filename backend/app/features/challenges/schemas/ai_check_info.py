from pydantic import BaseModel


class AiCheckInfo(BaseModel):
    used: bool  # submissions are sent to an AI service
    automatic: bool  # and it decides clear cases by itself

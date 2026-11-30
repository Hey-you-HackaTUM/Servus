from typing import Literal

Kind = Literal["compliment", "meme"]


AiDecision = Literal["approve", "reject", "unsure"]


Category = Literal[
    "none",
    "insult",
    "hate",
    "harassment",
    "threat",
    "sexual",
    "violence",
    "personal_data",
    "negative",
    "spam",
    "manipulation",
    "other",
    "unavailable",
]


# "auto": clear cases are decided by the AI. "suggest": the AI only advises, people decide.
Mode = Literal["auto", "suggest"]


Actor = Literal["ai", "team", "visitor"]

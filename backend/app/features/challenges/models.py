from dataclasses import dataclass
from typing import Literal

Slug = Literal["memes", "coffee", "compliments"]

# Title and instruction of each challenge until the quest desk changes them.
DEFAULT_TEXTS: dict[Slug, tuple[str, str]] = {
    "memes": (
        "Meme of hackaTUM",
        "Tap the funnier one, or upload your own meme.",
    ),
    "coffee": (
        "Coffee counter",
        "Just got a coffee? Tap the button. Every cup counts on the big screen.",
    ),
    "compliments": (
        "Compliment board",
        "What do you love about hackaTUM? Say it. Every message is checked before it shows up on the big screen.",
    ),
}


@dataclass(frozen=True, slots=True)
class ChallengeRecord:
    slug: Slug
    title: str
    instruction: str
    paused: bool
    visitor_uploads: bool  # only used by the meme battle

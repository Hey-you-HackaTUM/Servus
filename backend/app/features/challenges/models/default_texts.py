from app.features.challenges.models.slug import Slug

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

PUBLIC_MEDIA = "/api/media"


ADMIN_MEDIA = "/api/admin/media"


def picture_url(image: str, media_base: str) -> str:
    """Starter memes ship with the frontend ("/memes/..."); uploaded pictures are served by the API."""
    return image if image.startswith("/") else f"{media_base}/{image}"

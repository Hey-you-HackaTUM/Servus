"""Uploaded images.

Uploads come from the open internet, so a file is never stored as sent: it is decoded and
saved as a new JPEG. That rejects anything that is not an image and drops metadata
such as the GPS position in phone photos.
"""

import io
import re
import secrets
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

from app.config import settings
from app.shared.errors import NotFound

MAX_UPLOAD_BYTES = 8 * 1024 * 1024
MAX_PIXELS = 40_000_000
MAX_SIDE = 1400
FORMATS = {"JPEG", "PNG", "WEBP", "GIF"}
NAME = re.compile(r"[a-f0-9]{32}\.jpg")


class InvalidImage(ValueError):
    pass


def folder() -> Path:
    return settings.data_dir / "uploads"


def save_image(data: bytes) -> str:
    """Returns the new file name."""
    try:
        with Image.open(io.BytesIO(data)) as source:
            if source.format not in FORMATS:
                raise InvalidImage("Use a JPG, PNG, WebP or GIF picture")
            if source.width * source.height > MAX_PIXELS:
                raise InvalidImage("This picture is too large")
            image = ImageOps.exif_transpose(source)  # keep phone photos upright
            image.thumbnail((MAX_SIDE, MAX_SIDE))
            if image.mode != "RGB":  # JPEG has no transparency: put it on white
                rgba = image.convert("RGBA")
                image = Image.new("RGB", rgba.size, "white")
                image.paste(rgba, mask=rgba.getchannel("A"))
            clean = Image.new("RGB", image.size)
            clean.paste(image)
    except (UnidentifiedImageError, OSError, SyntaxError, Image.DecompressionBombError) as error:
        raise InvalidImage("This file is not a readable picture") from error

    name = f"{secrets.token_hex(16)}.jpg"
    folder().mkdir(parents=True, exist_ok=True)
    clean.save(folder() / name, "JPEG", quality=85)
    return name


def path_of(name: str) -> Path | None:
    if not NAME.fullmatch(name):
        return None
    path = folder() / name
    return path if path.is_file() else None


def require(name: str) -> Path:
    path = path_of(name)
    if path is None:
        raise NotFound("Picture not found")
    return path


def remove(name: str) -> None:
    if path := path_of(name):
        path.unlink()

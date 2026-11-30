"""Shared handling of picture uploads."""

from fastapi import HTTPException, UploadFile

from app.infrastructure import media


def store_upload(file: UploadFile) -> str:
    data = file.file.read(media.MAX_UPLOAD_BYTES + 1)
    if len(data) > media.MAX_UPLOAD_BYTES:
        raise HTTPException(413, "The picture is larger than 8 MB")
    try:
        return media.save_image(data)
    except media.InvalidImage as error:
        raise HTTPException(422, str(error)) from error

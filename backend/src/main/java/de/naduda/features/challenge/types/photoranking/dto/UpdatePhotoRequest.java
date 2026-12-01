package de.naduda.features.challenge.types.photoranking.dto;

import org.apache.commons.lang3.StringUtils;

import de.naduda.features.challenge.types.photoranking.model.Photo;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** @param title the team's label for the photo; may be empty */
public record UpdatePhotoRequest(@NotNull @Size(max = Photo.MAX_TITLE) String title) {

    public UpdatePhotoRequest {
        title = StringUtils.normalizeSpace(title);
    }
}

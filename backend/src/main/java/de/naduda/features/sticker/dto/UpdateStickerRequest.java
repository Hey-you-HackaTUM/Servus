package de.naduda.features.sticker.dto;

import de.naduda.features.sticker.model.Sticker;
import jakarta.validation.constraints.Size;

/** Every field is optional: what is left out stays as it is. The code of a sticker never changes. */
public record UpdateStickerRequest(
        @Size(min = 1) String challengeSlug,
        @Size(max = Sticker.MAX_LABEL) String label,
        Boolean active) {

    public UpdateStickerRequest {
        label = label == null ? null : label.strip();
    }
}

package de.naduda.features.sticker.dto;

import de.naduda.features.sticker.model.Sticker;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * @param challengeSlug the challenge the sticker opens
 * @param label         where the sticker hangs
 * @param code          optional own code, e.g. "coffee"; otherwise a random one
 */
public record CreateStickerRequest(
        @NotBlank String challengeSlug,
        @Size(max = Sticker.MAX_LABEL) String label,
        @Pattern(regexp = CODE) String code) {

    /** Codes are short and printable: letters, digits, dashes. */
    public static final String CODE = "[A-Za-z0-9-]{3,16}";

    public CreateStickerRequest {
        label = label == null ? "" : label.strip();
    }
}

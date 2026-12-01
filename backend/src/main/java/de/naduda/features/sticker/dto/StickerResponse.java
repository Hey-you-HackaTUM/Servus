package de.naduda.features.sticker.dto;

import java.time.Instant;

import de.naduda.features.sticker.model.Place;

import jakarta.annotation.Nullable;

/**
 * A sticker as the quest desk sees it.
 *
 * @param place where it hangs, null while nobody has put it on the map
 */
public record StickerResponse(
        String code,
        String challengeSlug,
        String label,
        String url,
        @Nullable Place place,
        boolean active,
        int scans,
        @Nullable Instant lastScanAt,
        Instant createdAt) {
}

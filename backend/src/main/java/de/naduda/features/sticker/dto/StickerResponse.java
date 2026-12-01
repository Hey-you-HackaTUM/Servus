package de.naduda.features.sticker.dto;

import java.time.Instant;

/** A sticker as the quest desk sees it. */
public record StickerResponse(
        String code,
        String challengeSlug,
        String label,
        String url,
        boolean active,
        int scans,
        Instant lastScanAt,
        Instant createdAt) {
}

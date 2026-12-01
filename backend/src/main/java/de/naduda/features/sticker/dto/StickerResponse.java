package de.naduda.features.sticker.dto;

import java.time.Instant;

import jakarta.annotation.Nullable;

/** A sticker as the quest desk sees it. */
public record StickerResponse(
        String code,
        String challengeSlug,
        String label,
        String url,
        boolean active,
        int scans,
        @Nullable Instant lastScanAt,
        Instant createdAt) {
}

package de.naduda.features.sticker.dto;

/**
 * What a phone learns after scanning: which challenge to show. Nothing else.
 *
 * @param url the address printed on the sticker
 */
public record PublicStickerResponse(String code, String challengeSlug, String label, String url) {
}

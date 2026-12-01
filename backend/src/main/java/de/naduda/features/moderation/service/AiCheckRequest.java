package de.naduda.features.moderation.service;

/**
 * What the AI gets to judge: one submission, and the challenge it was submitted to.
 *
 * @param challengeTitle       the challenge's title, as participants see it
 * @param challengeInstruction what participants are asked to do
 * @param guidance             the organizer's description of the challenge and of what must be filtered (may be empty)
 * @param text                 the answer, or the title of a photo (may be empty)
 * @param jpeg                 the picture of a photo, null for text
 */
public record AiCheckRequest(
        String challengeTitle,
        String challengeInstruction,
        String guidance,
        String text,
        byte[] jpeg) {
}

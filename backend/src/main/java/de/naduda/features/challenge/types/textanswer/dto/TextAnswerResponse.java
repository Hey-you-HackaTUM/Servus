package de.naduda.features.challenge.types.textanswer.dto;

import java.time.Instant;

import de.naduda.features.challenge.types.textanswer.model.TextAnswer;

/** @param approvedAt when the answer became public; the answers of a challenge are ordered by it, newest first */
public record TextAnswerResponse(Long id, String text, Instant createdAt, Instant approvedAt) {

    public static TextAnswerResponse of(TextAnswer answer) {
        return new TextAnswerResponse(answer.getId(), answer.getText(), answer.getCreatedAt(), answer.getStatusChangedAt());
    }
}

package de.naduda.features.challenge.types.textanswer.dto;

import java.time.Instant;

import de.naduda.features.challenge.types.textanswer.model.TextAnswer;

public record TextAnswerResponse(Long id, String text, Instant createdAt) {

    public static TextAnswerResponse of(TextAnswer answer) {
        return new TextAnswerResponse(answer.getId(), answer.getText(), answer.getCreatedAt());
    }
}

package de.naduda.features.challenge.types.textanswer.dto;

import de.naduda.features.challenge.types.textanswer.model.TextAnswer;
import de.naduda.shared.text.Texts;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** @param text the answer; line breaks and runs of spaces become one space */
public record SubmitTextAnswerRequest(
        @NotNull @Size(min = TextAnswer.MIN_LENGTH, max = TextAnswer.MAX_LENGTH) String text) {

    public SubmitTextAnswerRequest {
        text = text == null ? null : Texts.oneLine(text);
    }
}

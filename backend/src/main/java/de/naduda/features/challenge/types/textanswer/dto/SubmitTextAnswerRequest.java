package de.naduda.features.challenge.types.textanswer.dto;

import org.apache.commons.lang3.StringUtils;

import de.naduda.features.challenge.types.textanswer.model.TextAnswer;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** @param text the answer; line breaks and runs of spaces become one space */
public record SubmitTextAnswerRequest(
        @NotNull @Size(min = TextAnswer.MIN_LENGTH, max = TextAnswer.MAX_LENGTH) String text) {

    public SubmitTextAnswerRequest {
        text = text == null ? null : StringUtils.normalizeSpace(text);
    }
}

package de.naduda.features.challenge.types.poll.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** @param voterId random id made by the browser, only used so a device has one vote per poll */
public record PollVoteRequest(
        @NotNull Long optionId,
        @NotNull @Size(min = 8, max = 64) @Pattern(regexp = "[A-Za-z0-9\\-]+") String voterId) {
}

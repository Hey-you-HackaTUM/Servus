package de.naduda.features.challenge.types.photoranking.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** @param voterId random id made by the browser, only used to count each pair once per device */
public record PhotoVoteRequest(
        @NotNull Long winnerId,
        @NotNull Long loserId,
        @NotNull @Size(min = 8, max = 64) @Pattern(regexp = "[A-Za-z0-9\\-]+") String voterId) {
}

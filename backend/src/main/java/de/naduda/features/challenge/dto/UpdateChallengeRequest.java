package de.naduda.features.challenge.dto;

import java.time.Instant;

import de.naduda.features.challenge.model.ChallengeStatus;
import de.naduda.features.challenge.spi.ChallengeSettings;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Every field is optional: what is left out stays as it is. Slug and type of a challenge never change. */
public record UpdateChallengeRequest(
        @Size(min = 3, max = 60) String title,
        @Size(max = 160) String instruction,
        ChallengeStatus status,
        @Pattern(regexp = CreateChallengeRequest.DESIGN) String design,
        Instant startsAt,
        Instant endsAt,
        @Valid ChallengeSettings settings) {

    public UpdateChallengeRequest {
        title = title == null ? null : title.strip();
        instruction = instruction == null ? null : instruction.strip();
    }
}

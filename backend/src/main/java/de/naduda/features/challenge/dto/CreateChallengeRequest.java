package de.naduda.features.challenge.dto;

import java.time.Instant;

import de.naduda.features.challenge.spi.ChallengeSettings;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * @param settings decides the type of the new challenge: {"type": "check-in"}, {"type": "poll", "options": [...]}
 */
public record CreateChallengeRequest(
        @NotNull @Size(min = 3, max = 48) @Pattern(regexp = SLUG, message = "use lower-case letters, digits and dashes") String slug,
        @NotNull @Size(min = 3, max = 60) String title,
        @NotNull @Size(max = 160) String instruction,
        @Pattern(regexp = DESIGN) String design,
        Instant startsAt,
        Instant endsAt,
        @NotNull @Valid ChallengeSettings settings) {

    public static final String SLUG = "[a-z0-9]+(-[a-z0-9]+)*";
    public static final String DESIGN = "[a-z0-9-]{1,32}";

    public CreateChallengeRequest {
        title = title == null ? null : title.strip();
        instruction = instruction == null ? null : instruction.strip();
    }
}

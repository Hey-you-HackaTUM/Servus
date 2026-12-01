package de.naduda.features.challenge.types.poll.dto;

import java.util.List;

import de.naduda.features.challenge.spi.ChallengeSettings;
import de.naduda.features.challenge.types.poll.service.PollService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

/**
 * @param options the answers to choose from, in the order they are shown. When changing a poll, this
 *                is the whole new list: options with an id stay (and may get a new label or place),
 *                options without one are added, options left out are removed with their votes.
 */
public record PollSettings(
        @Size(min = PollService.MIN_OPTIONS, max = PollService.MAX_OPTIONS) List<@Valid PollOptionSettings> options)
        implements ChallengeSettings {
}

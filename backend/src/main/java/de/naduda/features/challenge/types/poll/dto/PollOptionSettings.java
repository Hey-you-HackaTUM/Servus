package de.naduda.features.challenge.types.poll.dto;

import org.apache.commons.lang3.StringUtils;

import de.naduda.features.challenge.types.poll.model.PollOption;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * @param id    the option to keep or rename; left out for a new option
 * @param label what people read on the button
 */
public record PollOptionSettings(Long id, @NotBlank @Size(min = 1, max = PollOption.MAX_LABEL) String label) {

    public PollOptionSettings {
        label = StringUtils.normalizeSpace(label);
    }

    public static PollOptionSettings of(PollOption option) {
        return new PollOptionSettings(option.getId(), option.getLabel());
    }
}

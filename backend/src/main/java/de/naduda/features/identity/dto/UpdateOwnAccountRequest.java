package de.naduda.features.identity.dto;

import de.naduda.features.identity.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

/**
 * Every field is optional: what is left out stays as it is.
 *
 * @param name  how the person appears, for example in a review's history
 * @param email what the person signs in with from now on
 */
public record UpdateOwnAccountRequest(
        @Size(min = 1, max = User.MAX_NAME) String name,
        @Email @Size(min = 3, max = 254) String email) {
}

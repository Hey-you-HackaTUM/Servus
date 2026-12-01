package de.naduda.features.identity.dto;

import de.naduda.features.identity.model.Role;
import de.naduda.features.identity.model.User;
import jakarta.validation.constraints.Size;

/**
 * Every field is optional: what is left out stays as it is.
 *
 * @param active   false: the person can no longer sign in, and is signed out everywhere
 * @param password a new password, for someone who forgot theirs; signs the person out everywhere
 */
public record UpdateUserRequest(
        @Size(min = 1, max = User.MAX_NAME) String name,
        Role role,
        Boolean active,
        @Size(min = User.MIN_PASSWORD, max = User.MAX_PASSWORD) String password) {
}

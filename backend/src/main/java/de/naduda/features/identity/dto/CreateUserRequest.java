package de.naduda.features.identity.dto;

import de.naduda.features.identity.model.Role;
import de.naduda.features.identity.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** @param password the first password; the person can change it after signing in */
public record CreateUserRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 1, max = User.MAX_NAME) String name,
        @NotNull Role role,
        @NotNull @Size(min = User.MIN_PASSWORD, max = User.MAX_PASSWORD) String password) {
}

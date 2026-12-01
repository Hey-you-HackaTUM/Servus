package de.naduda.features.identity.dto;

import de.naduda.features.identity.model.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        @NotBlank String currentPassword,
        @NotNull @Size(min = User.MIN_PASSWORD, max = User.MAX_PASSWORD) String newPassword) {
}

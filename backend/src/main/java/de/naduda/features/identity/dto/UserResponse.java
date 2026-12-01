package de.naduda.features.identity.dto;

import java.time.Instant;

import de.naduda.features.identity.model.Role;
import de.naduda.features.identity.model.User;

/** Someone who may sign in. The password is never part of an answer. */
public record UserResponse(Long id, String email, String name, Role role, boolean active, Instant createdAt) {

    public static UserResponse of(User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getName(), user.getRole(), user.isActive(), user.getCreatedAt());
    }
}

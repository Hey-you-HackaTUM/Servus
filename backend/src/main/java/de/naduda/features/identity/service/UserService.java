package de.naduda.features.identity.service;

import java.time.Clock;
import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.identity.dto.CreateUserRequest;
import de.naduda.features.identity.dto.UpdateOwnAccountRequest;
import de.naduda.features.identity.dto.UpdateUserRequest;
import de.naduda.features.identity.dto.UserResponse;
import de.naduda.features.identity.model.Role;
import de.naduda.features.identity.model.User;
import de.naduda.features.identity.repository.UserRepository;
import de.naduda.shared.error.CodeTakenException;
import de.naduda.shared.error.InvalidRequestException;
import de.naduda.shared.error.NotFoundException;
import lombok.RequiredArgsConstructor;

/** The people who may sign in: who they are, what they may do, their passwords. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokens;
    private final Clock clock;

    public List<UserResponse> findAll() {
        return users.findAllByOrderByCreatedAtAscIdAsc().stream().map(UserResponse::of).toList();
    }

    public UserResponse find(Long id) {
        return UserResponse.of(require(id));
    }

    public boolean noneExist() {
        return users.count() == 0;
    }

    @Transactional
    public UserResponse create(CreateUserRequest request) {
        String email = request.email().toLowerCase(Locale.ROOT);
        if (users.existsByEmail(email)) {
            throw new CodeTakenException("Someone with this e-mail address exists already");
        }
        User user = new User(email, request.name(), passwordEncoder.encode(request.password()), request.role(), clock.instant());
        return UserResponse.of(users.save(user));
    }

    /** Changes someone else's or one's own name, role, activity or password, as an admin. */
    @Transactional
    public UserResponse update(Long id, UpdateUserRequest changes) {
        User user = require(id);
        boolean losesAdminRights = user.getRole() == Role.ADMIN && user.isActive()
                && ((changes.role() != null && changes.role() != Role.ADMIN) || Boolean.FALSE.equals(changes.active()));
        if (losesAdminRights && users.countByRoleAndActiveTrue(Role.ADMIN) == 1) {
            throw new InvalidRequestException("This is the last admin; someone has to be able to manage the users");
        }
        if (changes.name() != null) {
            user.setName(changes.name());
        }
        if (changes.role() != null) {
            user.setRole(changes.role());
        }
        if (changes.active() != null) {
            user.setActive(changes.active());
        }
        if (changes.password() != null) {
            user.setPasswordHash(passwordEncoder.encode(changes.password()));
        }
        if (changes.password() != null || Boolean.FALSE.equals(changes.active())) {
            refreshTokens.revokeAllOf(id);
        }
        return UserResponse.of(user);
    }

    /** One's own name and e-mail address. */
    @Transactional
    public UserResponse updateOwnAccount(Long id, UpdateOwnAccountRequest changes) {
        User user = require(id);
        if (changes.name() != null) {
            user.setName(changes.name());
        }
        if (changes.email() != null) {
            String email = changes.email().toLowerCase(Locale.ROOT);
            if (!email.equals(user.getEmail()) && users.existsByEmail(email)) {
                throw new CodeTakenException("Someone with this e-mail address exists already");
            }
            user.setEmail(email);
        }
        return UserResponse.of(user);
    }

    /**
     * Removes an account for good; the person is signed out everywhere. What they decided stays in
     * the review histories, under their name. Nobody removes their own account, and one admin stays.
     */
    @Transactional
    public void delete(Long id, Long signedInUserId) {
        User user = require(id);
        if (id.equals(signedInUserId)) {
            throw new InvalidRequestException("You cannot delete the account you are signed in with");
        }
        if (user.getRole() == Role.ADMIN && user.isActive() && users.countByRoleAndActiveTrue(Role.ADMIN) == 1) {
            throw new InvalidRequestException("This is the last admin; someone has to be able to manage the users");
        }
        users.delete(user);
    }

    /** One's own password. Every sign-in of this person ends; the caller starts a new one for the device in use. */
    @Transactional
    public void changeOwnPassword(Long id, String currentPassword, String newPassword) {
        User user = require(id);
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new InvalidRequestException("The current password is wrong");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        refreshTokens.revokeAllOf(id);
    }

    private User require(Long id) {
        return users.findById(id).orElseThrow(() -> new NotFoundException("User not found"));
    }
}

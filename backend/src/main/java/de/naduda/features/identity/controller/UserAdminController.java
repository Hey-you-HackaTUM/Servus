package de.naduda.features.identity.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.identity.dto.CreateUserRequest;
import de.naduda.features.identity.dto.UpdateUserRequest;
import de.naduda.features.identity.dto.UserResponse;
import de.naduda.features.identity.service.UserService;
import de.naduda.infrastructure.web.DeskApi;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** The people who may sign in. Only admins get here. */
@DeskApi
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/users")
public class UserAdminController {

    private final UserService userService;

    /** Everyone who may sign in, in the order they were added. */
    @GetMapping
    public List<UserResponse> listUsers() {
        return userService.findAll();
    }

    /** Add someone who may sign in. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request) {
        return userService.create(request);
    }

    /** Delete someone's account for good. Not one's own, and never the last admin's. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable Long id, @AuthenticationPrincipal Jwt accessToken) {
        userService.delete(id, Long.valueOf(accessToken.getSubject()));
    }

    /** Change someone's name or role, give them a new password, or take their access away. */
    @PatchMapping("/{id}")
    public UserResponse updateUser(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest changes) {
        return userService.update(id, changes);
    }
}

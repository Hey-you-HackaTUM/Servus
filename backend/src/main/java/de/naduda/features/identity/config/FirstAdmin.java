package de.naduda.features.identity.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import de.naduda.features.identity.dto.CreateUserRequest;
import de.naduda.features.identity.model.Role;
import de.naduda.features.identity.service.UserService;
import de.naduda.infrastructure.config.IdentityProperties;
import de.naduda.infrastructure.config.NadudaProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Someone has to be able to sign in before anyone can add users. While there are no users, the
 * app creates an admin from the settings naduda.identity.first-admin-email and -password at start.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class FirstAdmin implements ApplicationRunner {

    private final UserService userService;
    private final NadudaProperties properties;

    @Override
    public void run(ApplicationArguments arguments) {
        IdentityProperties settings = properties.identity();
        if (!userService.noneExist()) {
            return;
        }
        if (settings.firstAdminEmail().isBlank() || settings.firstAdminPassword().isBlank()) {
            log.warn("Nobody can sign in to the quest desk yet: set naduda.identity.first-admin-email and -password and restart");
            return;
        }
        userService.create(new CreateUserRequest(settings.firstAdminEmail(), "Admin", Role.ADMIN, settings.firstAdminPassword()));
        log.info("Created the first admin, {}", settings.firstAdminEmail());
    }
}

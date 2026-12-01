package de.naduda.features.identity;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import de.naduda.IntegrationTest;
import de.naduda.features.identity.config.FirstAdmin;

/** The tests' settings name a first admin (see IntegrationTest); every test starts without users. */
class FirstAdminTest extends IntegrationTest {

    private static final String SIGN_IN = "{\"email\": \"first@example.org\", \"password\": \"the-first-password\"}";

    @Autowired
    private FirstAdmin firstAdmin;

    @Test
    void whileThereAreNoUsersTheStartCreatesAnAdminFromTheSettings() {
        firstAdmin.run(null);

        assertThat(mvc.post().uri("/api/identity/sign-in").contentType(MediaType.APPLICATION_JSON).content(SIGN_IN))
                .hasStatusOk().bodyJson().extractingPath("$.user.role").isEqualTo("ADMIN");
    }

    @Test
    void onceSomeoneExistsTheSettingsAreIgnored() {
        post("/api/admin/users", "{\"email\": \"anna@example.org\", \"name\": \"Anna\", \"role\": \"ADMIN\", \"password\": \"a-good-password\"}");

        firstAdmin.run(null);

        assertThat(jdbc.queryForObject("select count(*) from app_user", Long.class)).isEqualTo(1);
    }
}

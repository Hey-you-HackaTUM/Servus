package de.naduda;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import de.naduda.infrastructure.web.RateLimiter;

/**
 * Base of the tests that go through HTTP against the whole app and a real PostgreSQL (started by
 * Testcontainers). Runs as the admin app, so both the public and the quest desk routes exist.
 */
@SpringBootTest(properties = { "naduda.admin-api=true", "naduda.moderation.worker-enabled=false" })
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
public abstract class IntegrationTest {

    @Autowired
    protected MockMvcTester mvc;

    @Autowired
    protected JdbcTemplate jdbc;

    @Autowired
    private RateLimiter rateLimiter;

    @BeforeEach
    void startEmpty() {
        jdbc.execute("truncate table challenge restart identity cascade");
        rateLimiter.reset();
    }

    protected MvcTestResult get(String uri) {
        return mvc.get().uri(uri).exchange();
    }

    protected MvcTestResult post(String uri) {
        return mvc.post().uri(uri).exchange();
    }

    protected MvcTestResult post(String uri, String json) {
        return mvc.post().uri(uri).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    protected MvcTestResult patch(String uri, String json) {
        return mvc.patch().uri(uri).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    protected MvcTestResult delete(String uri) {
        return mvc.delete().uri(uri).exchange();
    }

    /** Creates a challenge through the quest desk's API, as an organizer would. */
    protected void createChallenge(String slug, String settings) {
        String body = """
                {"slug": "%s", "title": "A challenge", "instruction": "Take part.", "settings": %s}
                """.formatted(slug, settings);
        org.assertj.core.api.Assertions.assertThat(post("/api/admin/challenges", body)).hasStatus(201);
    }

    protected void createCheckIn(String slug) {
        createChallenge(slug, "{\"type\": \"check-in\"}");
    }
}

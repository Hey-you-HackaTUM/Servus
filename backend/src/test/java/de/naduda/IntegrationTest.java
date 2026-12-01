package de.naduda;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import de.naduda.features.moderation.FakeAiCheck;
import de.naduda.features.moderation.TestAiConfiguration;
import de.naduda.features.moderation.service.AiReviewService;
import de.naduda.infrastructure.web.RateLimiter;

/**
 * Base of the tests that go through HTTP against the whole app and a real PostgreSQL (started by
 * Testcontainers). Runs as the admin app, so both the public and the quest desk routes exist.
 */
@SpringBootTest(properties = { "naduda.admin-api=true", "naduda.moderation.worker-enabled=false" })
@AutoConfigureMockMvc
@Import({ TestcontainersConfiguration.class, TestAiConfiguration.class })
public abstract class IntegrationTest {

    @Autowired
    protected MockMvcTester mvc;

    @Autowired
    protected JdbcTemplate jdbc;

    /** Stands in for the AI service: enabled, and it judges by simple words in the text. */
    @Autowired
    protected FakeAiCheck ai;

    @Autowired
    private AiReviewService aiReviewService;

    @Autowired
    private RateLimiter rateLimiter;

    @BeforeEach
    void startEmpty() {
        jdbc.execute("truncate table challenge, review, review_event, review_job restart identity cascade");
        rateLimiter.reset();
        ai.reset();
    }

    /** Does what the background worker does while the app runs: works through the queue of AI checks. */
    protected void runAiChecks() {
        while (aiReviewService.processNext()) {
            // next one
        }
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

    protected MvcTestResult put(String uri, String json) {
        return mvc.put().uri(uri).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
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
        assertThat(post("/api/admin/challenges", body)).hasStatus(201);
    }

    protected void createCheckIn(String slug) {
        createChallenge(slug, "{\"type\": \"check-in\"}");
    }

    protected void createTextAnswer(String slug) {
        createChallenge(slug, "{\"type\": \"text-answer\"}");
    }
}

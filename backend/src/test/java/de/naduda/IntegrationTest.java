package de.naduda;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import com.github.kagkarlsson.scheduler.testhelper.ManualScheduler;

import de.naduda.features.moderation.FakeAiCheck;
import de.naduda.features.moderation.FakeAiConfiguration;
import de.naduda.features.moderation.ManualJobsConfiguration;
import de.naduda.infrastructure.web.RateLimiter;

/**
 * Base of the tests that go through HTTP against the whole app and a real PostgreSQL (started by
 * Testcontainers).
 */
@SpringBootTest(properties = { "db-scheduler.enabled=false", "naduda.data-dir=build/test-data",
        "naduda.identity.first-admin-email=first@example.org", "naduda.identity.first-admin-password=the-first-password" })
@AutoConfigureMockMvc
@Import({ TestcontainersConfiguration.class, FakeAiConfiguration.class, ManualJobsConfiguration.class })
public abstract class IntegrationTest {

    /** Empties every table the migrations made, whatever tables there are, and starts their ids at 1 again. */
    public static final String EMPTY_EVERY_TABLE = """
            do $$ declare tables text; begin
                select string_agg(format('%I', tablename), ', ') into tables from pg_tables
                    where schemaname = 'public' and tablename <> 'flyway_schema_history';
                execute 'truncate table ' || tables || ' restart identity cascade';
            end $$
            """;

    /**
     * Someone who signed in, for requests to the quest desk. The token is not a real one: most tests
     * are about what the desk does, not about signing in. IdentityApiTest signs in for real.
     */
    public static final RequestPostProcessor SIGNED_IN_ADMIN = SecurityMockMvcRequestPostProcessors.jwt()
            .jwt(token -> token.subject("1").claim("name", "Test Admin").claim("role", "ADMIN"))
            .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"));

    @Autowired
    protected MockMvcTester mvc;

    @Autowired
    protected JdbcTemplate jdbc;

    /** Stands in for the AI service: enabled, and it judges by simple words in the text. */
    @Autowired
    protected FakeAiCheck ai;

    /** Background jobs are stored as in the real app, but run only when a test says so. */
    @Autowired
    private ManualScheduler jobs;

    @Autowired
    private RateLimiter rateLimiter;

    @BeforeEach
    void startEmpty() {
        jdbc.execute(EMPTY_EVERY_TABLE);
        rateLimiter.reset();
        ai.reset();
    }

    /** Runs the AI checks that wait, as the job scheduler does by itself while the app runs. */
    protected void runAiChecks() {
        jobs.setTime(Instant.now().plusSeconds(1));
        jobs.runAnyDueExecutions();
    }

    /** What the quest desk sends is sent as someone who signed in; everything else as a stranger. */
    private static RequestPostProcessor senderOf(String uri) {
        return uri.startsWith("/api/admin") ? SIGNED_IN_ADMIN : request -> request;
    }

    protected MvcTestResult get(String uri) {
        return mvc.get().uri(uri).with(senderOf(uri)).exchange();
    }

    protected MvcTestResult post(String uri) {
        return mvc.post().uri(uri).with(senderOf(uri)).exchange();
    }

    protected MvcTestResult post(String uri, String json) {
        return mvc.post().uri(uri).with(senderOf(uri)).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    protected MvcTestResult put(String uri, String json) {
        return mvc.put().uri(uri).with(senderOf(uri)).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    protected MvcTestResult patch(String uri, String json) {
        return mvc.patch().uri(uri).with(senderOf(uri)).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    /** Sends a picture as a form upload, as the pages do. */
    protected MvcTestResult upload(String uri, byte[] picture) {
        return mvc.post().uri(uri).multipart().file(new MockMultipartFile("image", "photo.png", "image/png", picture))
                .with(senderOf(uri)).exchange();
    }

    /** An upload from the quest desk, which also sends a title. */
    protected MvcTestResult uploadAsTeam(String uri, String title, byte[] picture) {
        return mvc.post().uri(uri).multipart().file(new MockMultipartFile("image", "photo.png", "image/png", picture))
                .param("title", title).with(senderOf(uri)).exchange();
    }

    protected MvcTestResult delete(String uri) {
        return mvc.delete().uri(uri).with(senderOf(uri)).exchange();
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

    protected void createPhotoRanking(String slug) {
        createChallenge(slug, "{\"type\": \"photo-ranking\"}");
    }

    protected void createTextAnswer(String slug) {
        createChallenge(slug, "{\"type\": \"text-answer\"}");
    }
}

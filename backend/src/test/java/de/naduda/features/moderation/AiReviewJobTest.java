package de.naduda.features.moderation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import java.time.Duration;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import de.naduda.IntegrationTest;
import de.naduda.TestcontainersConfiguration;

/**
 * The AI check as it runs in the real app: with the job scheduler switched on, a submission is
 * checked in the background without anyone asking for it. The other tests run jobs by hand.
 */
@SpringBootTest(properties = "db-scheduler.polling-interval=200ms")
@AutoConfigureMockMvc
@Import({ TestcontainersConfiguration.class, FakeAiConfiguration.class })
class AiReviewJobTest {

    @Autowired
    private MockMvcTester mvc;

    @Autowired
    private JdbcTemplate jdbc;

    @BeforeEach
    void startEmpty() {
        jdbc.execute(IntegrationTest.EMPTY_EVERY_TABLE);
    }

    @Test
    void aSubmissionIsCheckedInTheBackground() {
        String challenge = """
                {"slug": "compliments", "title": "Compliments", "instruction": "Say something kind.",
                 "settings": {"type": "text-answer"}}
                """;
        assertThat(mvc.post().uri("/api/admin/challenges").with(IntegrationTest.SIGNED_IN_ADMIN)
                .contentType(MediaType.APPLICATION_JSON).content(challenge))
                .hasStatus(201);

        assertThat(mvc.post().uri("/api/challenges/compliments/answers").contentType(MediaType.APPLICATION_JSON)
                .content("{\"text\": \"You are great\"}")).hasStatus(201);

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() -> assertThat(mvc.get().uri("/api/challenges/compliments/results"))
                .bodyJson().extractingPath("$.total").isEqualTo(1));
        assertThat(jdbc.queryForObject("select count(*) from scheduled_tasks", Long.class)).isZero();
    }
}

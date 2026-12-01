package de.naduda;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClient;

/**
 * Starts the app exactly as it runs in production: a real web server, the settings of
 * application.yml, the real AI check (without a key) and the real job scheduler. The other tests
 * replace some of these parts, so only this one notices when the real parts do not fit together.
 */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT, properties = "naduda.data-dir=../build/data-of-the-start-test")
@Import(TestcontainersConfiguration.class)
class ApplicationStartsTest {

    @LocalServerPort
    private int port;

    @Test
    void theAppStartsAndAnswers() {
        RestClient http = RestClient.create("http://localhost:" + port);

        ResponseEntity<String> health = http.get().uri("/actuator/health").retrieve().toEntity(String.class);
        ResponseEntity<String> challenges = http.get().uri("/api/challenges").retrieve().toEntity(String.class);

        assertThat(health.getStatusCode().value()).isEqualTo(200);
        assertThat(health.getBody()).contains("\"UP\"");
        assertThat(challenges.getStatusCode().value()).isEqualTo(200);
    }
}

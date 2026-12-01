package de.naduda.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import de.naduda.TestcontainersConfiguration;
import de.naduda.features.moderation.FakeAiConfiguration;
import de.naduda.features.moderation.ManualJobsConfiguration;

/** The app as the internet sees it: without the quest desk. The other tests run as the admin app. */
@SpringBootTest(properties = { "naduda.admin-api=false", "db-scheduler.enabled=false" })
@AutoConfigureMockMvc
@Import({ TestcontainersConfiguration.class, FakeAiConfiguration.class, ManualJobsConfiguration.class })
class PublicAppTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void theDesksRoutesDoNotExist() {
        String challenge = "{\"slug\": \"coffee\", \"title\": \"Coffee\", \"instruction\": \"\", \"settings\": {\"type\": \"check-in\"}}";

        assertThat(mvc.post().uri("/api/admin/challenges").contentType(MediaType.APPLICATION_JSON).content(challenge)).hasStatus(404);
        assertThat(mvc.get().uri("/api/admin/stickers")).hasStatus(404);
        assertThat(mvc.get().uri("/api/admin/media/0123456789abcdef0123456789abcdef.jpg")).hasStatus(404);
        assertThat(mvc.delete().uri("/api/admin/challenges/coffee")).hasStatus(404);
    }

    @Test
    void thePublicRoutesWorkAndTheDocumentationShowsOnlyThem() {
        assertThat(mvc.get().uri("/api/challenges")).hasStatusOk();
        // every address is a key of "paths" and so starts with a quote; the introduction only mentions the desk
        assertThat(mvc.get().uri("/api/openapi.json")).hasStatusOk().bodyText().contains("\"/api/challenges/{slug}/results\"")
                .doesNotContain("\"/api/admin");
    }
}

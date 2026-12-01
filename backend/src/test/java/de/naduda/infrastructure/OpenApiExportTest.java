package de.naduda.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

/**
 * The API description the frontend's client is generated from lives in backend/openapi.json. This
 * test keeps the file true: it fails when the API changed and the file did not. To update the file,
 * run the tests with -PupdateOpenApi.
 */
class OpenApiExportTest extends IntegrationTest {

    private static final Path FILE = Path.of("openapi.json");

    @Test
    void theDescriptionFileMatchesTheApi() throws IOException {
        String current = get("/api/openapi.json").getResponse().getContentAsString(StandardCharsets.UTF_8);
        if (Boolean.getBoolean("openapi.update")) {
            Files.writeString(FILE, current);
        }

        assertThat(FILE).as("run ./gradlew test -PupdateOpenApi and commit openapi.json").exists();
        assertThat(Files.readString(FILE)).as("run ./gradlew test -PupdateOpenApi and commit openapi.json").isEqualTo(current);
    }
}

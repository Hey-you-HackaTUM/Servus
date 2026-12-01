package de.naduda.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

/** The built frontend is served next to the API; here a tiny stand-in for it. */
class FrontendTest extends IntegrationTest {

    private static final String PAGE = "<!doctype html><title>the frontend</title>";

    @BeforeAll
    static void buildFrontend() throws IOException {
        Path folder = Path.of("build/test-frontend");
        Files.createDirectories(folder.resolve("assets"));
        Files.writeString(folder.resolve("index.html"), PAGE);
        Files.writeString(folder.resolve("assets/app-4f2a.js"), "console.log('app')");
        Files.writeString(folder.resolve("logo.svg"), "<svg/>");
    }

    @Test
    void everyAddressTheFrontendDrawsGetsItsPage() {
        for (String address : new String[] { "/challenges/coffee", "/challenges/coffee/screen", "/screen", "/coffee", "/K7QX2" }) {
            assertThat(get(address)).as(address).hasStatusOk().hasContentTypeCompatibleWith("text/html").hasBodyTextEqualTo(PAGE);
        }
        assertThat(get("/")).as("the start address is handed on to the page").hasForwardedUrl("/index.html");
        assertThat(get("/index.html")).hasStatusOk().hasBodyTextEqualTo(PAGE);
        assertThat(get("/challenges/coffee")).as("always asked again, so a new release shows up").hasHeader("Cache-Control", "no-cache");
    }

    @Test
    void theFilesOfTheFrontendAreServed() {
        assertThat(get("/assets/app-4f2a.js")).hasStatusOk().hasBodyTextEqualTo("console.log('app')")
                .hasHeader("Cache-Control", "max-age=31536000, public, immutable");
        assertThat(get("/logo.svg")).hasStatusOk().hasBodyTextEqualTo("<svg/>");
    }

    @Test
    void aMissingFileOrApiAddressIsNotAnsweredWithThePage() {
        assertThat(get("/assets/gone.js")).hasStatus(404);
        assertThat(get("/favicon.ico")).hasStatus(404);
        assertThat(get("/api/nope")).hasStatus(404);
        assertThat(get("/api/challenges/nope")).hasStatus(404).hasContentTypeCompatibleWith("application/problem+json");
    }
}

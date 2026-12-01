package de.naduda.features.challenge;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

class ChallengeApiTest extends IntegrationTest {

    @Test
    void aCreatedChallengeIsReachableUnderItsSlug() {
        String body = """
                {"slug": "morning-coffee", "title": "  Coffee counter ", "instruction": "Tap for every cup.",
                 "settings": {"type": "check-in"}}
                """;
        assertThat(post("/api/admin/challenges", body)).hasStatus(201);

        assertThat(get("/api/challenges/morning-coffee")).hasStatusOk().bodyJson()
                .extractingPath("$.title").isEqualTo("Coffee counter");
        assertThat(get("/api/challenges/morning-coffee")).bodyJson().extractingPath("$.type").isEqualTo("check-in");
        assertThat(get("/api/challenges/morning-coffee")).bodyJson().extractingPath("$.settings.type").isEqualTo("check-in");
        assertThat(get("/api/challenges/morning-coffee")).bodyJson().extractingPath("$.status").isEqualTo("LIVE");
        assertThat(get("/api/challenges/morning-coffee")).bodyJson().extractingPath("$.design").isEqualTo("default");
        assertThat(get("/api/challenges")).bodyJson().extractingPath("$.length()").isEqualTo(1);
    }

    @Test
    void theTypeOfAChallengeFollowsFromItsSettings() {
        String noSettings = """
                {"slug": "coffee", "title": "Coffee", "instruction": ""}
                """;
        String unknownType = """
                {"slug": "coffee", "title": "Coffee", "instruction": "", "settings": {"type": "time-travel"}}
                """;

        assertThat(post("/api/admin/challenges", noSettings)).hasStatus(400);
        assertThat(post("/api/admin/challenges", unknownType)).hasStatus(400);
    }

    @Test
    void anAddressCanOnlyBeUsedOnce() {
        createCheckIn("coffee");
        String again = """
                {"slug": "coffee", "title": "Another one", "instruction": "", "settings": {"type": "check-in"}}
                """;
        assertThat(post("/api/admin/challenges", again)).hasStatus(409)
                .bodyJson().extractingPath("$.detail").isEqualTo("This address is taken");
    }

    @Test
    void slugsAreLowerCaseWordsWithDashes() {
        for (String slug : new String[] { "Coffee", "coffee break", "-coffee", "co" }) {
            String body = """
                    {"slug": "%s", "title": "Coffee", "instruction": "", "settings": {"type": "check-in"}}
                    """.formatted(slug);
            assertThat(post("/api/admin/challenges", body)).as(slug).hasStatus(400);
        }
    }

    @Test
    void anInvalidRequestIsToldWhichFieldsAreWrong() {
        String body = """
                {"slug": "Not A Slug", "title": "ab", "instruction": "", "settings": {"type": "check-in"}}
                """;

        assertThat(post("/api/admin/challenges", body)).hasStatus(400).bodyJson().extractingPath("$.fields.title")
                .isEqualTo("size must be between 3 and 60");
        assertThat(post("/api/admin/challenges", body)).bodyJson().extractingPath("$.fields.slug")
                .isEqualTo("use lower-case letters, digits and dashes");
        assertThat(post("/api/admin/challenges", body)).bodyJson().extractingPath("$.detail").asString()
                .contains("slug: use lower-case letters, digits and dashes").contains("title: size must be between 3 and 60");
    }

    @Test
    void theDeskChangesTextsStatusAndDesign() {
        createCheckIn("coffee");
        String changes = """
                {"title": "Coffee counter", "status": "PAUSED", "design": "coffee"}
                """;
        assertThat(patch("/api/admin/challenges/coffee", changes)).hasStatusOk();

        assertThat(get("/api/challenges/coffee")).bodyJson().extractingPath("$.title").isEqualTo("Coffee counter");
        assertThat(get("/api/challenges/coffee")).bodyJson().extractingPath("$.status").isEqualTo("PAUSED");
        assertThat(get("/api/challenges/coffee")).bodyJson().extractingPath("$.design").isEqualTo("coffee");
        assertThat(get("/api/challenges/coffee")).bodyJson().extractingPath("$.instruction").isEqualTo("Take part.");
    }

    @Test
    void anUnknownChallengeIsNotFound() {
        assertThat(get("/api/challenges/nope")).hasStatus(404)
                .bodyJson().extractingPath("$.detail").isEqualTo("Challenge not found");
        assertThat(get("/api/challenges/nope/results")).hasStatus(404);
        assertThat(patch("/api/admin/challenges/nope", "{}")).hasStatus(404);
    }

    @Test
    void deletingAChallengeRemovesWhatPeopleDidInIt() {
        createCheckIn("coffee");
        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(201);

        assertThat(delete("/api/admin/challenges/coffee")).hasStatus(204);

        assertThat(get("/api/challenges/coffee")).hasStatus(404);
        assertThat(jdbc.queryForObject("select count(*) from check_in", Long.class)).isZero();
    }
}

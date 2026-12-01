package de.naduda.features.challenge;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

class ChallengeApiTest extends IntegrationTest {

    @Test
    void aCreatedChallengeIsReachableUnderItsSlug() {
        String body = """
                {"slug": "morning-coffee", "type": "CHECK_IN", "title": "  Coffee counter ", "instruction": "Tap for every cup."}
                """;
        assertThat(post("/api/admin/challenges", body)).hasStatus(201);

        assertThat(get("/api/challenges/morning-coffee")).hasStatusOk().bodyJson()
                .extractingPath("$.title").isEqualTo("Coffee counter");
        assertThat(get("/api/challenges/morning-coffee")).bodyJson().extractingPath("$.status").isEqualTo("LIVE");
        assertThat(get("/api/challenges/morning-coffee")).bodyJson().extractingPath("$.design").isEqualTo("default");
        assertThat(get("/api/challenges")).bodyJson().extractingPath("$.length()").isEqualTo(1);
    }

    @Test
    void anAddressCanOnlyBeUsedOnce() {
        createChallenge("coffee", "CHECK_IN");
        String again = """
                {"slug": "coffee", "type": "POLL", "title": "Another one", "instruction": ""}
                """;
        assertThat(post("/api/admin/challenges", again)).hasStatus(409)
                .bodyJson().extractingPath("$.detail").isEqualTo("This address is taken");
    }

    @Test
    void slugsAreLowerCaseWordsWithDashes() {
        for (String slug : new String[] { "Coffee", "coffee break", "-coffee", "co" }) {
            String body = """
                    {"slug": "%s", "type": "CHECK_IN", "title": "Coffee", "instruction": ""}
                    """.formatted(slug);
            assertThat(post("/api/admin/challenges", body)).as(slug).hasStatus(400);
        }
    }

    @Test
    void theDeskChangesTextsStatusAndDesign() {
        createChallenge("coffee", "CHECK_IN");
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
        assertThat(patch("/api/admin/challenges/nope", "{}")).hasStatus(404);
    }

    @Test
    void deletingAChallengeRemovesWhatPeopleDidInIt() {
        createChallenge("coffee", "CHECK_IN");
        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(201);

        assertThat(delete("/api/admin/challenges/coffee")).hasStatus(204);

        assertThat(get("/api/challenges/coffee")).hasStatus(404);
        assertThat(jdbc.queryForObject("select count(*) from check_in", Long.class)).isZero();
    }
}

package de.naduda.features.challenge.types.checkin;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

class CheckInApiTest extends IntegrationTest {

    @Test
    void everyTapIsCounted() {
        createCheckIn("coffee");

        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(201)
                .bodyJson().extractingPath("$.total").isEqualTo(1);
        post("/api/challenges/coffee/check-ins");

        assertThat(get("/api/challenges/coffee/results")).hasStatusOk()
                .bodyJson().extractingPath("$.total").isEqualTo(2);
        assertThat(get("/api/challenges/coffee/results")).bodyJson().extractingPath("$.type").isEqualTo("check-in");
        assertThat(get("/api/challenges/coffee/results")).bodyJson().extractingPath("$.hours[0]").isEqualTo(2);
    }

    @Test
    void aTapCanCountMoreThanOne() {
        createChallenge("stairs", "{\"type\": \"check-in\", \"amount\": 24, \"unit\": \"steps\"}");
        assertThat(get("/api/challenges/stairs")).bodyJson().extractingPath("$.settings.amount").isEqualTo(24);
        assertThat(get("/api/challenges/stairs")).bodyJson().extractingPath("$.settings.unit").isEqualTo("steps");

        post("/api/challenges/stairs/check-ins");
        assertThat(post("/api/challenges/stairs/check-ins")).bodyJson().extractingPath("$.total").isEqualTo(48);
        assertThat(get("/api/challenges/stairs/results")).bodyJson().extractingPath("$.checkIns").isEqualTo(2);
        assertThat(get("/api/challenges/stairs/results")).bodyJson().extractingPath("$.hours[0]").isEqualTo(48);

        // another staircase from now on: what was counted before stays as it was
        assertThat(patch("/api/admin/challenges/stairs", "{\"settings\": {\"type\": \"check-in\", \"amount\": 30}}")).hasStatusOk()
                .bodyJson().extractingPath("$.settings.unit").isEqualTo("steps");
        assertThat(post("/api/challenges/stairs/check-ins")).bodyJson().extractingPath("$.total").isEqualTo(78);
        assertThat(delete("/api/admin/challenges/stairs/check-ins/latest")).bodyJson().extractingPath("$.total").isEqualTo(48);
    }

    @Test
    void aTapCountsOneUnlessTheChallengeSaysOtherwise() {
        createCheckIn("coffee");

        assertThat(get("/api/challenges/coffee")).bodyJson().extractingPath("$.settings.amount").isEqualTo(1);
        assertThat(get("/api/challenges/coffee")).bodyJson().extractingPath("$.settings.unit").isEqualTo("");
        for (String settings : new String[] { "{\"type\": \"check-in\", \"amount\": 0}", "{\"type\": \"check-in\", \"amount\": 1000001}",
                "{\"type\": \"check-in\", \"unit\": \"%s\"}".formatted("x".repeat(31)) }) {
            assertThat(patch("/api/admin/challenges/coffee", "{\"settings\": " + settings + "}")).as(settings).hasStatus(400);
        }
    }

    @Test
    void theDeskTakesTheLatestTapBack() {
        createCheckIn("coffee");
        post("/api/challenges/coffee/check-ins");
        post("/api/challenges/coffee/check-ins");

        assertThat(delete("/api/admin/challenges/coffee/check-ins/latest")).hasStatusOk()
                .bodyJson().extractingPath("$.total").isEqualTo(1);
        delete("/api/admin/challenges/coffee/check-ins/latest");
        assertThat(delete("/api/admin/challenges/coffee/check-ins/latest")).hasStatusOk()
                .bodyJson().extractingPath("$.total").isEqualTo(0);
    }

    @Test
    void aPausedChallengeTakesNoTapsButShowsItsResult() {
        createCheckIn("coffee");
        post("/api/challenges/coffee/check-ins");
        patch("/api/admin/challenges/coffee", "{\"status\": \"PAUSED\"}");

        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(409)
                .bodyJson().extractingPath("$.detail").isEqualTo("This challenge is taking a break.");
        assertThat(get("/api/challenges/coffee/results")).bodyJson().extractingPath("$.total").isEqualTo(1);
    }

    @Test
    void anUnknownChallengeHasNoCheckIns() {
        assertThat(post("/api/challenges/nope/check-ins")).hasStatus(404);
    }

    @Test
    void oneAddressCannotTapWithoutEnd() {
        createCheckIn("coffee");
        for (int tap = 0; tap < 40; tap++) {
            assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(201);
        }

        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(429);
    }
}

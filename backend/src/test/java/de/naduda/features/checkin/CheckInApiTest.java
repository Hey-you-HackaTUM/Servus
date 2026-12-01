package de.naduda.features.checkin;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

class CheckInApiTest extends IntegrationTest {

    @Test
    void everyTapIsCounted() {
        createChallenge("coffee", "CHECK_IN");

        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(201)
                .bodyJson().extractingPath("$.total").isEqualTo(1);
        post("/api/challenges/coffee/check-ins");

        assertThat(get("/api/challenges/coffee/check-ins")).hasStatusOk()
                .bodyJson().extractingPath("$.total").isEqualTo(2);
        assertThat(get("/api/challenges/coffee/check-ins")).bodyJson().extractingPath("$.hours[0]").isEqualTo(2);
    }

    @Test
    void theDeskTakesTheLatestTapBack() {
        createChallenge("coffee", "CHECK_IN");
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
        createChallenge("coffee", "CHECK_IN");
        post("/api/challenges/coffee/check-ins");
        patch("/api/admin/challenges/coffee", "{\"status\": \"PAUSED\"}");

        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(409)
                .bodyJson().extractingPath("$.detail").isEqualTo("This challenge is taking a break.");
        assertThat(get("/api/challenges/coffee/check-ins")).bodyJson().extractingPath("$.total").isEqualTo(1);
    }

    @Test
    void onlyCheckInChallengesHaveCheckIns() {
        createChallenge("favourite", "POLL");

        assertThat(post("/api/challenges/favourite/check-ins")).hasStatus(404);
        assertThat(get("/api/challenges/favourite/check-ins")).hasStatus(404);
        assertThat(post("/api/challenges/nope/check-ins")).hasStatus(404);
    }

    @Test
    void oneAddressCannotTapWithoutEnd() {
        createChallenge("coffee", "CHECK_IN");
        for (int tap = 0; tap < 40; tap++) {
            assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(201);
        }

        assertThat(post("/api/challenges/coffee/check-ins")).hasStatus(429);
    }
}

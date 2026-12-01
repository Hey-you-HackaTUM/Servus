package de.naduda.features.challenge.types.poll;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

class PollApiTest extends IntegrationTest {

    private static final String VOTES = "/api/challenges/lunch/poll/votes";
    private static final String RESULTS = "/api/challenges/lunch/results";

    private static String poll(String slug, String options) {
        return """
                {"slug": "%s", "title": "Lunch", "instruction": "What do we eat?", "settings": {"type": "poll", "options": %s}}
                """.formatted(slug, options);
    }

    private static String vote(int option, String voter) {
        return "{\"optionId\": %d, \"voterId\": \"%s\"}".formatted(option, voter);
    }

    /** A poll "lunch" with the options Pizza (id 1), Pasta (2) and Salad (3). */
    private void createLunchPoll() {
        String options = "[{\"label\": \"Pizza\"}, {\"label\": \" Pasta \"}, {\"label\": \"Salad\"}]";
        assertThat(post("/api/admin/challenges", poll("lunch", options))).hasStatus(201);
    }

    @Test
    void aPollShowsItsOptionsInTheirOrder() {
        createLunchPoll();

        assertThat(get("/api/challenges/lunch")).hasStatusOk().bodyJson().extractingPath("$.type").isEqualTo("poll");
        assertThat(get("/api/challenges/lunch")).bodyJson().extractingPath("$.settings.options[*].label")
                .asArray().containsExactly("Pizza", "Pasta", "Salad");
        assertThat(get("/api/challenges/lunch")).bodyJson().extractingPath("$.settings.options[*].id")
                .asArray().containsExactly(1, 2, 3);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.type").isEqualTo("poll");
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(0);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.options[*].votes").asArray().containsExactly(0, 0, 0);
    }

    @Test
    void aDeviceHasOneVoteAndMayChangeIt() {
        createLunchPoll();

        assertThat(post(VOTES, vote(1, "device-0001"))).hasStatusOk().bodyJson().extractingPath("$.total").isEqualTo(1);
        post(VOTES, vote(1, "device-0002"));
        post(VOTES, vote(3, "device-0003"));
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.options[*].votes").asArray().containsExactly(2, 0, 1);

        assertThat(post(VOTES, vote(2, "device-0001"))).bodyJson().extractingPath("$.total").isEqualTo(3);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.options[*].votes").asArray().containsExactly(1, 1, 1);
    }

    @Test
    void aDeviceThatVotesSeveralTimesAtOnceStillHasOneVote() throws Exception {
        createLunchPoll();
        List<Callable<Integer>> votes = new ArrayList<>();
        for (int voter = 0; voter < 10; voter++) {
            for (int option = 1; option <= 3; option++) {
                String body = vote(option, "device-%04d".formatted(voter));
                votes.add(() -> post(VOTES, body).getResponse().getStatus());
            }
        }

        try (ExecutorService pool = Executors.newFixedThreadPool(12)) {
            for (Future<Integer> status : pool.invokeAll(votes)) {
                assertThat(status.get()).isEqualTo(200);
            }
        }

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(10);
    }

    @Test
    void aPollHasTwoToEightOptionsWithALabel() {
        String nine = "[" + "{\"label\": \"x\"},".repeat(8) + "{\"label\": \"x\"}]";

        assertThat(post("/api/admin/challenges", poll("a-poll", "[{\"label\": \"Only one\"}]"))).hasStatus(400);
        assertThat(post("/api/admin/challenges", poll("a-poll", nine))).hasStatus(400);
        assertThat(post("/api/admin/challenges", poll("a-poll", "[{\"label\": \"Yes\"}, {\"label\": \"  \"}]"))).hasStatus(400);
        assertThat(post("/api/admin/challenges", poll("a-poll", "null"))).hasStatus(400)
                .bodyJson().extractingPath("$.detail").isEqualTo("A poll needs 2 to 8 options");
        assertThat(get("/api/challenges/a-poll")).as("nothing half-created stays").hasStatus(404);
    }

    @Test
    void theDeskRenamesAddsAndRemovesOptions() {
        createLunchPoll();
        post(VOTES, vote(1, "device-0001"));
        post(VOTES, vote(2, "device-0002"));
        String changed = """
                {"settings": {"type": "poll", "options": [{"label": "Soup"}, {"id": 1, "label": "Pizza Margherita"}, {"id": 3, "label": "Salad"}]}}
                """;

        assertThat(patch("/api/admin/challenges/lunch", changed)).hasStatusOk()
                .bodyJson().extractingPath("$.settings.options[*].label").asArray()
                .containsExactly("Soup", "Pizza Margherita", "Salad");

        // Pasta is gone with its vote, Pizza kept its vote under the new label
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.options[*].votes").asArray().containsExactly(0, 1, 0);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(1);
    }

    @Test
    void optionsStayWhenOnlyOtherThingsChange() {
        createLunchPoll();

        assertThat(patch("/api/admin/challenges/lunch", "{\"title\": \"Lunch today\", \"settings\": {\"type\": \"poll\"}}")).hasStatusOk();
        String unknownOption = "{\"settings\": {\"type\": \"poll\", \"options\": [{\"id\": 1, \"label\": \"Pizza\"}, {\"id\": 99, \"label\": \"?\"}]}}";
        assertThat(patch("/api/admin/challenges/lunch", unknownOption)).hasStatus(400)
                .bodyJson().extractingPath("$.detail").isEqualTo("This poll has no option 99");

        assertThat(get("/api/challenges/lunch")).bodyJson().extractingPath("$.settings.options[*].label")
                .asArray().containsExactly("Pizza", "Pasta", "Salad");
    }

    @Test
    void onlyOptionsOfTheLivePollCanBeChosen() {
        createLunchPoll();
        assertThat(post("/api/admin/challenges", poll("dinner", "[{\"label\": \"Yes\"}, {\"label\": \"No\"}]"))).hasStatus(201);
        createCheckIn("coffee");

        assertThat(post(VOTES, vote(4, "device-0001"))).as("option of another poll").hasStatus(404)
                .bodyJson().extractingPath("$.detail").isEqualTo("Option not found");
        assertThat(post(VOTES, vote(1, "me"))).as("voter id").hasStatus(400);
        assertThat(post("/api/challenges/coffee/poll/votes", vote(1, "device-0001"))).hasStatus(404);
        patch("/api/admin/challenges/lunch", "{\"status\": \"PAUSED\"}");
        assertThat(post(VOTES, vote(1, "device-0001"))).hasStatus(409);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(0);
    }

    @Test
    void deletingAPollRemovesItsOptionsAndVotes() {
        createLunchPoll();
        post(VOTES, vote(1, "device-0001"));

        assertThat(delete("/api/admin/challenges/lunch")).hasStatus(204);

        assertThat(jdbc.queryForObject("select count(*) from poll_option", Long.class)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from poll_vote", Long.class)).isZero();
    }
}

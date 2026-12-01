package de.naduda.features.challenge.types.textanswer;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

class TextAnswerApiTest extends IntegrationTest {

    private static final String ANSWERS = "/api/challenges/compliments/answers";
    private static final String RESULTS = "/api/challenges/compliments/results";
    private static final String DESK = "/api/admin/challenges/compliments/moderation";

    private static String answer(String text) {
        return "{\"text\": \"%s\"}".formatted(text);
    }

    private void approve(int id) {
        assertThat(post("/api/admin/moderation/text-answer/" + id + "/decision", "{\"status\": \"APPROVED\"}")).hasStatus(204);
    }

    @Test
    void anAnswerIsShownOnceItWasApproved() {
        createTextAnswer("compliments");

        assertThat(post(ANSWERS, answer("You are great"))).hasStatus(201)
                .bodyJson().extractingPath("$.status").isEqualTo("PENDING");
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(0);

        runAiChecks();

        assertThat(get(RESULTS)).hasStatusOk().bodyJson().extractingPath("$.total").isEqualTo(1);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.type").isEqualTo("text-answer");
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.answers[0].text").isEqualTo("You are great");
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.answers[0].approvedAt").isNotNull();
        assertThat(get("/api/challenges/compliments")).bodyJson().extractingPath("$.settings.type").isEqualTo("text-answer");
    }

    @Test
    void anAnswerIsOneLineOfThreeTo160Characters() {
        createTextAnswer("compliments");

        assertThat(post(ANSWERS, answer("  You   are\\n great  "))).hasStatus(201);
        assertThat(post(ANSWERS, answer(" a  "))).hasStatus(400);
        assertThat(post(ANSWERS, answer("x".repeat(161)))).hasStatus(400);
        assertThat(post(ANSWERS, "{}")).hasStatus(400);

        runAiChecks();
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.answers[0].text").isEqualTo("You are great");
    }

    @Test
    void theMostRecentlyApprovedAnswerComesFirst() {
        createTextAnswer("compliments");
        post(ANSWERS, answer("maybe the first"));
        post(ANSWERS, answer("maybe the second"));

        approve(2);
        approve(1);

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.answers[0].text").isEqualTo("maybe the first");
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.answers[1].text").isEqualTo("maybe the second");
    }

    @Test
    void aPausedChallengeTakesNoAnswersButShowsThem() {
        createTextAnswer("compliments");
        post(ANSWERS, answer("You are great"));
        runAiChecks();
        patch("/api/admin/challenges/compliments", "{\"status\": \"PAUSED\"}");

        assertThat(post(ANSWERS, answer("One more"))).hasStatus(409);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(1);
    }

    @Test
    void onlyTextAnswerChallengesTakeAnswers() {
        createCheckIn("coffee");

        assertThat(post("/api/challenges/coffee/answers", answer("You are great"))).hasStatus(404);
        assertThat(post("/api/challenges/nope/answers", answer("You are great"))).hasStatus(404);
    }

    @Test
    void theReviewQueueOfAChallengeCanBeFull() {
        createTextAnswer("compliments");
        createTextAnswer("wishes");
        jdbc.update("""
                insert into text_answer (challenge_id, text, status, created_at, status_changed_at)
                select id, 'waiting', 'PENDING', now(), now() from challenge, generate_series(1, 300)
                where slug = 'compliments'
                """);

        assertThat(post(ANSWERS, answer("You are great"))).hasStatus(503)
                .bodyJson().extractingPath("$.detail").isEqualTo("The review queue is full. Try again later.");
        assertThat(post("/api/challenges/wishes/answers", answer("You are great"))).hasStatus(201);
    }

    @Test
    void theDeskDeletesAnAnswerWithItsReview() {
        createTextAnswer("compliments");
        post(ANSWERS, answer("You are great"));
        runAiChecks();

        assertThat(delete("/api/admin/challenges/compliments/answers/1")).hasStatus(204);

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(0);
        assertThat(get(DESK)).bodyJson().extractingPath("$.items.length()").isEqualTo(0);
        assertThat(jdbc.queryForObject("select count(*) from review", Long.class)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from review_event", Long.class)).isZero();
        assertThat(delete("/api/admin/challenges/compliments/answers/1")).hasStatus(404);
    }

    @Test
    void anAnswerIsDeletedThroughItsOwnChallengeOnly() {
        createTextAnswer("compliments");
        createTextAnswer("wishes");
        post(ANSWERS, answer("You are great"));

        assertThat(delete("/api/admin/challenges/wishes/answers/1")).hasStatus(404);
    }

    @Test
    void deletingTheChallengeRemovesItsAnswersAndTheirReviews() {
        createTextAnswer("compliments");
        post(ANSWERS, answer("You are great"));
        post(ANSWERS, answer("You idiot"));
        runAiChecks();
        put(DESK + "/rules", "{\"mode\": \"SUGGEST\", \"guidance\": \"Kind words only.\"}");

        assertThat(delete("/api/admin/challenges/compliments")).hasStatus(204);

        for (String table : new String[] { "text_answer", "review", "review_event", "moderation_rules" }) {
            assertThat(jdbc.queryForObject("select count(*) from " + table, Long.class)).as(table).isZero();
        }
    }

    @Test
    void oneAddressCannotSendWithoutEnd() {
        createTextAnswer("compliments");
        for (int sent = 0; sent < 30; sent++) {
            assertThat(post(ANSWERS, answer("You are great"))).hasStatus(201);
        }

        assertThat(post(ANSWERS, answer("You are great"))).hasStatus(429);
    }
}

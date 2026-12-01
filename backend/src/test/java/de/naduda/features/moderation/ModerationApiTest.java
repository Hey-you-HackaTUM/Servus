package de.naduda.features.moderation;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;
import de.naduda.features.moderation.service.AiCheckRequest;

class ModerationApiTest extends IntegrationTest {

    private static final String ANSWERS = "/api/challenges/compliments/answers";
    private static final String RESULTS = "/api/challenges/compliments/results";
    private static final String INFO = "/api/challenges/compliments/moderation";
    private static final String DESK = "/api/admin/challenges/compliments/moderation";
    private static final String FIRST = "/api/admin/moderation/text-answer/1";

    private void submit(String text) {
        assertThat(post(ANSWERS, "{\"text\": \"%s\"}".formatted(text))).hasStatus(201);
    }

    private void setRules(String mode, String guidance) {
        String rules = "{\"mode\": \"%s\", \"guidance\": \"%s\"}".formatted(mode, guidance);
        assertThat(put(DESK + "/rules", rules)).hasStatusOk();
    }

    @Test
    void theAiDecidesClearCasesAndLeavesTheRestToPeople() {
        createTextAnswer("compliments");
        submit("You are great");
        submit("You idiot");
        submit("maybe funny");

        runAiChecks();

        // newest first
        assertThat(get(DESK)).hasStatusOk().bodyJson().extractingPath("$.items[*].status")
                .asArray().containsExactly("PENDING", "REJECTED", "APPROVED");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[*].decidedBy").asArray().containsExactly(null, "AI", "AI");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[1].ai.category").isEqualTo("INSULT");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[1].ai.reason").isEqualTo("Insults someone.");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[1].ai.model").isEqualTo("fake-model · rules test");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[2].history[*].action")
                .asArray().containsExactly("submitted", "advised: approve", "approved");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[2].history[*].by")
                .asArray().containsExactly("VISITOR", "AI", "AI");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[*].checking").asArray().containsOnly(false);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(1);
    }

    @Test
    void theAiJudgesByWhatTheOrganizerWroteAboutTheChallenge() {
        createTextAnswer("compliments");
        createTextAnswer("wishes");
        setRules("AUTO", "Compliments for strangers at a hackathon. No first names.");

        submit("You are great");
        post("/api/challenges/wishes/answers", "{\"text\": \"More coffee\"}");
        runAiChecks();

        assertThat(ai.requests()).containsExactly(
                new AiCheckRequest("A challenge", "Take part.", "Compliments for strangers at a hackathon. No first names.",
                        "You are great", null),
                new AiCheckRequest("A challenge", "Take part.", "", "More coffee", null));
        assertThat(get(DESK)).bodyJson().extractingPath("$.rules.guidance")
                .isEqualTo("Compliments for strangers at a hackathon. No first names.");
        assertThat(get(DESK)).bodyJson().extractingPath("$.rules.mode").isEqualTo("AUTO");
    }

    @Test
    void aChallengeStartsWithTheAiDecidingClearCases() {
        createTextAnswer("compliments");

        assertThat(get(DESK)).bodyJson().extractingPath("$.rules.mode").isEqualTo("AUTO");
        assertThat(get(DESK)).bodyJson().extractingPath("$.rules.guidance").isEqualTo("");
        assertThat(get(DESK)).bodyJson().extractingPath("$.ai.enabled").isEqualTo(true);
        assertThat(get(INFO)).hasStatusOk().bodyJson().extractingPath("$.used").isEqualTo(true);
        assertThat(get(INFO)).bodyJson().extractingPath("$.automatic").isEqualTo(true);
    }

    @Test
    void whereTheAiOnlyAdvisesPeopleDecide() {
        createTextAnswer("compliments");
        setRules("SUGGEST", "");
        submit("You are great");

        runAiChecks();

        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].status").isEqualTo("PENDING");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].ai.decision").isEqualTo("APPROVE");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].decidedBy").isNull();
        assertThat(get(INFO)).bodyJson().extractingPath("$.used").isEqualTo(true);
        assertThat(get(INFO)).bodyJson().extractingPath("$.automatic").isEqualTo(false);
    }

    @Test
    void whereTheOrganizerWantsNoAiNothingIsSentToIt() {
        createTextAnswer("compliments");
        setRules("MANUAL", "");
        submit("You are great");

        runAiChecks();

        assertThat(ai.requests()).isEmpty();
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].status").isEqualTo("PENDING");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].checking").isEqualTo(false);
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].ai").isNull();
        assertThat(get(INFO)).bodyJson().extractingPath("$.used").isEqualTo(false);
        assertThat(post(FIRST + "/recheck")).hasStatus(400)
                .bodyJson().extractingPath("$.detail").isEqualTo("The AI check is switched off for this challenge");
    }

    @Test
    void withoutAnApiKeyPeopleReviewEverything() {
        ai.disable();
        createTextAnswer("compliments");
        submit("You are great");

        runAiChecks();

        assertThat(ai.requests()).isEmpty();
        assertThat(get(DESK)).bodyJson().extractingPath("$.ai.enabled").isEqualTo(false);
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].checking").isEqualTo(false);
        assertThat(get(INFO)).bodyJson().extractingPath("$.used").isEqualTo(false);
        assertThat(get(INFO)).bodyJson().extractingPath("$.automatic").isEqualTo(false);
    }

    @Test
    void theTeamDecidesAndMayCorrectTheText() {
        createTextAnswer("compliments");
        submit("maybe funny");
        runAiChecks();

        assertThat(post(FIRST + "/decision", "{\"status\": \"APPROVED\", \"text\": \"  Maybe   funny!\"}")).hasStatus(204);

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.answers[0].text").isEqualTo("Maybe funny!");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].decidedBy").isEqualTo("TEAM");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].decidedByName").isEqualTo("Test Admin");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].history[2].action").isEqualTo("approved");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].history[2].by").isEqualTo("TEAM");
        assertThat(get(DESK)).as("the history names the person").bodyJson().extractingPath("$.items[0].history[2].name").isEqualTo("Test Admin");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].history[1].name").isNull();
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].history[2].note").isEqualTo("text edited");
    }

    @Test
    void theTeamCanTakeBackWhatTheAiApproved() {
        createTextAnswer("compliments");
        submit("You are great");
        runAiChecks();

        assertThat(post(FIRST + "/decision", "{\"status\": \"REJECTED\"}")).hasStatus(204);

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.total").isEqualTo(0);
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].status").isEqualTo("REJECTED");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].decidedBy").isEqualTo("TEAM");
    }

    @Test
    void aDecisionByAPersonWinsOverTheAi() {
        createTextAnswer("compliments");
        submit("You idiot");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].checking").isEqualTo(true);

        post(FIRST + "/decision", "{\"status\": \"APPROVED\"}");
        runAiChecks();

        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].status").isEqualTo("APPROVED");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].decidedBy").isEqualTo("TEAM");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].ai.decision").isEqualTo("REJECT");
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].checking").isEqualTo(false);
    }

    @Test
    void theTeamCanAskTheAiAgain() {
        createTextAnswer("compliments");
        submit("maybe funny");
        runAiChecks();

        assertThat(post(FIRST + "/recheck")).hasStatus(204);
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].checking").isEqualTo(true);
        runAiChecks();

        assertThat(ai.requests()).hasSize(2);
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].history[*].action").asArray()
                .containsExactly("submitted", "advised: unsure", "asked the AI to check again", "advised: unsure");
    }

    @Test
    void aDecisionIsApprovedOrRejectedForAnExistingSubmission() {
        createTextAnswer("compliments");
        submit("maybe funny");

        assertThat(post(FIRST + "/decision", "{\"status\": \"PENDING\"}")).hasStatus(400);
        assertThat(post(FIRST + "/decision", "{}")).hasStatus(400);
        assertThat(post(FIRST + "/decision", "{\"status\": \"APPROVED\", \"text\": \"ok\"}")).hasStatus(400)
                .bodyJson().extractingPath("$.detail").isEqualTo("An answer has 3 to 160 characters");
        assertThat(post("/api/admin/moderation/text-answer/99/decision", "{\"status\": \"APPROVED\"}")).hasStatus(404);
        assertThat(post("/api/admin/moderation/poems/1/decision", "{\"status\": \"APPROVED\"}")).hasStatus(404);
        assertThat(get(DESK)).bodyJson().extractingPath("$.items[0].status").isEqualTo("PENDING");
    }

    @Test
    void theDeskSeesWhereSomethingWaitsWithoutLoadingIt() {
        createTextAnswer("compliments");
        createTextAnswer("wishes");
        createCheckIn("coffee");
        submit("maybe funny");
        submit("maybe not");
        submit("You are great");
        runAiChecks();

        assertThat(get("/api/admin/moderation/waiting")).hasStatusOk().bodyJson().extractingPath("$[*].challengeSlug")
                .asArray().containsExactly("compliments");
        assertThat(get("/api/admin/moderation/waiting")).bodyJson().extractingPath("$[0].waiting").isEqualTo(2);
    }

    @Test
    void theRulesNeedAModeAndAreLimitedInLength() {
        createTextAnswer("compliments");

        assertThat(put(DESK + "/rules", "{\"guidance\": \"Kind words only.\"}")).hasStatus(400);
        assertThat(put(DESK + "/rules", "{\"mode\": \"SOMETIMES\", \"guidance\": \"\"}")).hasStatus(400);
        assertThat(put(DESK + "/rules", "{\"mode\": \"AUTO\", \"guidance\": \"%s\"}".formatted("x".repeat(1001)))).hasStatus(400);
        assertThat(put(DESK + "/rules", "{\"mode\": \"SUGGEST\", \"guidance\": \" Kind words only.\\nNo names. \"}")).hasStatusOk()
                .bodyJson().extractingPath("$.guidance").isEqualTo("Kind words only.\nNo names.");
    }

    @Test
    void aChallengeWithoutSubmissionsHasNothingToModerate() {
        createCheckIn("coffee");

        assertThat(get("/api/challenges/coffee/moderation")).hasStatus(404)
                .bodyJson().extractingPath("$.detail").isEqualTo("This challenge takes no submissions");
        assertThat(get("/api/admin/challenges/coffee/moderation")).hasStatus(404);
        assertThat(put("/api/admin/challenges/coffee/moderation/rules", "{\"mode\": \"AUTO\", \"guidance\": \"\"}")).hasStatus(404);
        assertThat(get("/api/admin/challenges/nope/moderation")).hasStatus(404);
    }
}

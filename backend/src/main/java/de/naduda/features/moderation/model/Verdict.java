package de.naduda.features.moderation.model;

/** What the AI says about one submission. */
public record Verdict(AiDecision decision, AiCategory category, String reason) {

    private static final int MAX_REASON = 300;

    /** For everything that went wrong: a person has to look. */
    public static Verdict unsure(String reason) {
        return new Verdict(AiDecision.UNSURE, AiCategory.UNAVAILABLE, reason);
    }

    /**
     * The verdict as the review may use it. An incomplete answer, or one that contradicts itself
     * ("approve" with a reason to reject, "reject" without one), is not a clear case.
     */
    public Verdict settled() {
        if (decision == null || category == null || reason == null || category == AiCategory.UNAVAILABLE) {
            return unsure("The AI check did not give a usable answer.");
        }
        String shortReason = reason.length() > MAX_REASON ? reason.substring(0, MAX_REASON) : reason;
        boolean contradiction = decision != AiDecision.UNSURE
                && (decision == AiDecision.APPROVE) != (category == AiCategory.NONE);
        if (contradiction) {
            return new Verdict(AiDecision.UNSURE, AiCategory.OTHER, shortReason);
        }
        return new Verdict(decision, category, shortReason);
    }
}

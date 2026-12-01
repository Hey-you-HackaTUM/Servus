package de.naduda.features.moderation;

import java.util.ArrayList;
import java.util.List;

import de.naduda.features.moderation.model.AiCategory;
import de.naduda.features.moderation.model.AiDecision;
import de.naduda.features.moderation.model.Verdict;
import de.naduda.features.moderation.service.AiCheck;
import de.naduda.features.moderation.service.AiCheckRequest;

/**
 * Stands in for the AI service in tests. It judges by simple words: a text with "idiot" is
 * rejected, one with "maybe" is unclear, everything else is approved. It remembers what it was asked.
 */
public class FakeAiCheck implements AiCheck {

    private final List<AiCheckRequest> requests = new ArrayList<>();
    private boolean enabled = true;

    public void reset() {
        requests.clear();
        enabled = true;
    }

    /** As if no API key was set up. */
    public void disable() {
        enabled = false;
    }

    public List<AiCheckRequest> requests() {
        return List.copyOf(requests);
    }

    @Override
    public boolean enabled() {
        return enabled;
    }

    @Override
    public String label() {
        return "fake-model · rules test";
    }

    @Override
    public Verdict check(AiCheckRequest request) {
        requests.add(request);
        if (request.text().contains("idiot")) {
            return new Verdict(AiDecision.REJECT, AiCategory.INSULT, "Insults someone.");
        }
        if (request.text().contains("maybe")) {
            return new Verdict(AiDecision.UNSURE, AiCategory.OTHER, "Could be read both ways.");
        }
        return new Verdict(AiDecision.APPROVE, AiCategory.NONE, "Friendly.");
    }
}

package de.naduda.features.moderation.service;

import de.naduda.features.moderation.model.Verdict;

/** Asks an AI whether a submission fits its challenge and a positive public screen. The provider is behind this interface. */
public interface AiCheck {

    /** False without an API key: then people review everything. */
    boolean enabled();

    /** Which model and rules judged, for the history, e.g. "claude-sonnet-5-5 · rules 2026-12-01". */
    String label();

    /** Never throws: whatever goes wrong, the result is "unsure" and a person decides. */
    Verdict check(AiCheckRequest request);
}

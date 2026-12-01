package de.naduda.shared.dto;

import de.naduda.shared.model.SubmissionStatus;

/** The answer to a submission: it was taken and waits for its review. */
public record SubmissionAcceptedResponse(SubmissionStatus status) {

    public static SubmissionAcceptedResponse pending() {
        return new SubmissionAcceptedResponse(SubmissionStatus.PENDING);
    }
}

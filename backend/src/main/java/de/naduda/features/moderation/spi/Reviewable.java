package de.naduda.features.moderation.spi;

import java.util.List;
import java.util.Optional;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.moderation.model.Submission;
import de.naduda.features.moderation.model.Waiting;
import de.naduda.shared.model.SubmissionStatus;

/**
 * A kind of submission, as the review sees it. A challenge type whose input has to be reviewed
 * provides one bean of this interface; the review then never has to know what it handles.
 */
public interface Reviewable {

    /** The name of this kind, e.g. "text-answer". It is stored with every review and is part of the desk's addresses. */
    String kind();

    /** Challenges of this class take submissions of this kind. */
    Class<? extends Challenge> challengeClass();

    Optional<Submission> findSubmission(Long id);

    /** What the quest desk reviews in one challenge, in any order. */
    List<Submission> findSubmissions(Long challengeId);

    /** How many submissions wait for their review, for every challenge that has some waiting. */
    List<Waiting> countWaiting();

    /** Moves a submission to a status, optionally with a corrected text. Does nothing if it is gone. */
    void setStatus(Long id, SubmissionStatus status, String correctedText);
}

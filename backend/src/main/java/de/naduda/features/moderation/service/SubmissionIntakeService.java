package de.naduda.features.moderation.service;

import java.time.Clock;
import java.util.Collection;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.github.kagkarlsson.scheduler.SchedulerClient;

import de.naduda.features.moderation.config.AiReviewJob;
import de.naduda.features.moderation.model.Actor;
import de.naduda.features.moderation.model.Review;
import de.naduda.features.moderation.model.ReviewEvent;
import de.naduda.features.moderation.repository.ReviewEventRepository;
import de.naduda.features.moderation.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;

/** Where challenge types report what was handed in and what was deleted. */
@Service
@RequiredArgsConstructor
public class SubmissionIntakeService {

    private final ReviewRepository reviews;
    private final ReviewEventRepository events;
    private final SchedulerClient jobs;
    private final ModerationRulesService rulesService;
    private final Clock clock;

    /** A new submission: log it and, if the challenge uses the AI, queue the check for what visitors sent. */
    @Transactional
    public void submitted(String kind, Long id, Long challengeId, Actor by) {
        events.save(new ReviewEvent(kind, id, clock.instant(), by, "submitted", ""));
        if (by == Actor.VISITOR && rulesService.usesAi(challengeId)) {
            queueCheck(kind, id);
        }
    }

    /**
     * Marks the submission as being checked and schedules the job. The job is stored in this
     * transaction, so it exists exactly when the submission does.
     */
    @Transactional
    public void queueCheck(String kind, Long id) {
        Review review = reviews.findByKindAndSubjectId(kind, id).orElseGet(() -> new Review(kind, id));
        review.startChecking();
        Review saved = reviews.save(review);
        jobs.scheduleIfNotExists(AiReviewJob.DESCRIPTOR.instance(String.valueOf(saved.getId())).scheduledTo(clock.instant()));
    }

    /** These submissions are deleted for good: remove their reviews and history too. A job that still waits finds nothing to do. */
    @Transactional
    public void forget(String kind, Collection<Long> ids) {
        reviews.deleteByKindAndSubjectIdIn(kind, ids);
        events.deleteByKindAndSubjectIdIn(kind, ids);
    }
}

package de.naduda.features.moderation.service;

import java.time.Clock;
import java.util.Optional;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.moderation.model.ReviewJob;
import de.naduda.features.moderation.model.ReviewJobState;
import de.naduda.features.moderation.repository.ReviewJobRepository;
import lombok.RequiredArgsConstructor;

/** The queue of submissions that wait for the AI check. Each method is one short transaction. */
@Component
@RequiredArgsConstructor
public class ReviewJobQueue {

    private final ReviewJobRepository jobs;
    private final Clock clock;

    @Transactional
    public void add(String kind, Long subjectId) {
        jobs.save(new ReviewJob(kind, subjectId, clock.instant()));
    }

    /** Takes the oldest waiting job, so that no other worker takes it too. Empty if nothing waits. */
    @Transactional
    public Optional<ReviewJob> take() {
        Optional<ReviewJob> job = jobs.lockNextWaiting();
        job.ifPresent(taken -> taken.setState(ReviewJobState.PROCESSING));
        return job;
    }

    @Transactional
    public void finish(ReviewJob job) {
        jobs.deleteById(job.getId());
    }

    /** After a failed check: the job waits again, so the item doesn't stay "checking" forever. */
    @Transactional
    public void putBack(ReviewJob job) {
        jobs.findById(job.getId()).ifPresent(waiting -> waiting.setState(ReviewJobState.WAITING));
    }

    /** After a restart: checks that were interrupted run again. */
    @Transactional
    public void requeueUnfinished() {
        jobs.makeAllWaiting();
    }
}

package de.naduda.features.moderation.service;

import java.time.Clock;
import java.util.Locale;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.service.ChallengeLookup;
import de.naduda.features.moderation.model.Actor;
import de.naduda.features.moderation.model.AiDecision;
import de.naduda.features.moderation.model.ModerationMode;
import de.naduda.features.moderation.model.ModerationRules;
import de.naduda.features.moderation.model.Review;
import de.naduda.features.moderation.model.ReviewEvent;
import de.naduda.features.moderation.model.ReviewJob;
import de.naduda.features.moderation.model.Submission;
import de.naduda.features.moderation.model.Verdict;
import de.naduda.features.moderation.repository.ReviewEventRepository;
import de.naduda.features.moderation.repository.ReviewRepository;
import de.naduda.features.moderation.spi.Reviewable;
import de.naduda.infrastructure.media.PictureStorage;
import de.naduda.shared.model.SubmissionStatus;
import lombok.RequiredArgsConstructor;

/**
 * The automatic part of the review. Takes one submission after the other from the queue, asks the
 * AI with the rules of the submission's challenge and stores its advice. Where the challenge lets
 * the AI decide, a clear verdict is applied at once; everything else waits for a person. The AI
 * never changes an item that a person has decided.
 */
@Service
@RequiredArgsConstructor
public class AiReviewService {

    private final ReviewJobQueue queue;
    private final Reviewables reviewables;
    private final ReviewRepository reviews;
    private final ReviewEventRepository events;
    private final ModerationRulesService rulesService;
    private final ChallengeLookup challenges;
    private final PictureStorage pictures;
    private final AiCheck aiCheck;
    private final TransactionTemplate transaction;
    private final Clock clock;

    /** Takes one job from the queue and checks it. False if there was none. */
    public boolean processNext() {
        Optional<ReviewJob> job = queue.take();
        if (job.isEmpty()) {
            return false;
        }
        try {
            process(job.get().getKind(), job.get().getSubjectId());
        } catch (RuntimeException failure) {
            queue.putBack(job.get());
            throw failure;
        }
        queue.finish(job.get());
        return true;
    }

    /** Runs the AI check for one submission and applies the result where that is allowed. */
    public void process(String kind, Long id) {
        Optional<Submission> submission = reviewables.of(kind).findSubmission(id);
        if (submission.isEmpty()) {
            return;
        }
        Verdict verdict = assess(submission.get());  // takes seconds: outside any transaction
        transaction.executeWithoutResult(status -> store(kind, id, verdict));
    }

    private Verdict assess(Submission submission) {
        Optional<Challenge> challenge = challenges.findById(submission.challengeId());
        String title = challenge.map(Challenge::getTitle).orElse("");
        String instruction = challenge.map(Challenge::getInstruction).orElse("");
        String guidance = rulesService.of(submission.challengeId()).getGuidance();
        if (submission.pictureFile() == null) {
            return aiCheck.check(new AiCheckRequest(title, instruction, guidance, submission.text(), null));
        }
        Optional<byte[]> picture = pictures.read(submission.pictureFile());
        if (picture.isEmpty()) {
            return Verdict.unsure("Picture not found.");
        }
        return aiCheck.check(new AiCheckRequest(title, instruction, guidance, submission.text(), picture.get()));
    }

    private void store(String kind, Long id, Verdict verdict) {
        Reviewable reviewable = reviewables.of(kind);
        Review review = reviews.findWithLockByKindAndSubjectId(kind, id).orElseGet(() -> new Review(kind, id));
        Optional<Submission> current = reviewable.findSubmission(id);
        if (current.isEmpty()) {  // deleted while the AI was looking
            return;
        }
        boolean decidedBefore = review.isDecided();
        review.advisedByAi(verdict, aiCheck.label(), clock.instant());
        events.save(new ReviewEvent(kind, id, clock.instant(), Actor.AI,
                "advised: " + verdict.decision().name().toLowerCase(Locale.ROOT), verdict.reason()));

        ModerationRules rules = rulesService.of(current.get().challengeId());
        boolean clear = verdict.decision() != AiDecision.UNSURE;
        boolean stillOpen = !decidedBefore && current.get().status() == SubmissionStatus.PENDING;
        if (clear && stillOpen && rules.getMode() == ModerationMode.AUTO) {
            SubmissionStatus decided = verdict.decision() == AiDecision.APPROVE
                    ? SubmissionStatus.APPROVED : SubmissionStatus.REJECTED;
            review.decidedByAi(clock.instant());
            reviewable.setStatus(id, decided, null);
            events.save(new ReviewEvent(kind, id, clock.instant(), Actor.AI, decided.name().toLowerCase(Locale.ROOT), ""));
        }
        reviews.save(review);
    }
}

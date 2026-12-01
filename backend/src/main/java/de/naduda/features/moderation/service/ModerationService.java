package de.naduda.features.moderation.service;

import java.time.Clock;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.service.ChallengeLookup;
import de.naduda.features.moderation.dto.AiAdviceResponse;
import de.naduda.features.moderation.dto.AiStatusResponse;
import de.naduda.features.moderation.dto.HistoryEntryResponse;
import de.naduda.features.moderation.dto.ModerationItemResponse;
import de.naduda.features.moderation.dto.ModerationOverviewResponse;
import de.naduda.features.moderation.dto.ModerationRulesResponse;
import de.naduda.features.moderation.dto.WaitingResponse;
import de.naduda.features.moderation.model.Actor;
import de.naduda.features.moderation.model.Review;
import de.naduda.features.moderation.model.ReviewEvent;
import de.naduda.features.moderation.model.Submission;
import de.naduda.features.moderation.repository.ReviewEventRepository;
import de.naduda.features.moderation.repository.ReviewRepository;
import de.naduda.features.moderation.spi.Reviewable;
import de.naduda.infrastructure.config.NadudaProperties;
import de.naduda.infrastructure.media.PictureStorage;
import de.naduda.shared.error.InvalidRequestException;
import de.naduda.shared.error.NotFoundException;
import de.naduda.shared.model.SubmissionStatus;
import lombok.RequiredArgsConstructor;

/**
 * Review of submissions: who decided what and why. Every decision by the team and every verdict of
 * the AI is logged, so staff can see everything and step in at any time. A decision by a person
 * always wins: the AI never changes an item that a person has decided.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ModerationService {

    private final Reviewables reviewables;
    private final ReviewRepository reviews;
    private final ReviewEventRepository events;
    private final SubmissionIntakeService intake;
    private final ModerationRulesService rulesService;
    private final ChallengeLookup challenges;
    private final AiCheck aiCheck;
    private final NadudaProperties properties;
    private final Clock clock;

    /** A decision by someone of the team. Rejected items stay visible in the quest desk. */
    @Transactional
    public void decide(String kind, Long id, SubmissionStatus status, String correctedText, String teamMember) {
        if (status == SubmissionStatus.PENDING) {
            throw new InvalidRequestException("A decision is APPROVED or REJECTED");
        }
        Reviewable reviewable = reviewables.of(kind);
        Submission submission = reviewable.findSubmission(id).orElseThrow(() -> new NotFoundException("Not found"));
        // marked before the change, so a running AI check cannot override it
        Review review = reviews.findWithLockByKindAndSubjectId(kind, id).orElseGet(() -> new Review(kind, id));
        review.decidedByTeam(clock.instant(), teamMember);
        reviews.save(review);
        reviewable.setStatus(id, status, correctedText);
        boolean edited = correctedText != null && !correctedText.equals(submission.text());
        events.save(new ReviewEvent(kind, id, clock.instant(), Actor.TEAM, status.name().toLowerCase(Locale.ROOT),
                edited ? "text edited" : "", teamMember));
    }

    /** Asks the AI again. Its advice is stored; a decision by the team stays as it is. */
    @Transactional
    public void recheck(String kind, Long id, String teamMember) {
        Submission submission = reviewables.of(kind).findSubmission(id)
                .orElseThrow(() -> new NotFoundException("Not found"));
        if (!rulesService.usesAi(submission.challengeId())) {
            throw new InvalidRequestException("The AI check is switched off for this challenge");
        }
        events.save(new ReviewEvent(kind, id, clock.instant(), Actor.TEAM, "asked the AI to check again", "", teamMember));
        intake.queueCheck(kind, id);
    }

    /** Where something waits for a person, for the desk's list of challenges. Cheap: it only counts. */
    public List<WaitingResponse> waiting() {
        return reviewables.all().stream().flatMap(reviewable -> reviewable.countWaiting().stream())
                .flatMap(waiting -> challenges.findById(waiting.challengeId()).stream()
                        .map(challenge -> new WaitingResponse(challenge.getSlug(), waiting.submissions())))
                .sorted(Comparator.comparing(WaitingResponse::challengeSlug))
                .toList();
    }

    /** What the quest desk shows for one challenge: its rules and everything submitted, newest first. */
    public ModerationOverviewResponse overview(String slug) {
        Challenge challenge = challenges.require(slug);
        Reviewable reviewable = reviewables.forChallenge(challenge);
        List<Submission> submissions = reviewable.findSubmissions(challenge.getId());
        List<Long> ids = submissions.stream().map(Submission::id).toList();
        Map<Long, Review> reviewOf = reviews.findByKindAndSubjectIdIn(reviewable.kind(), ids).stream()
                .collect(Collectors.toMap(Review::getSubjectId, Function.identity()));
        Map<Long, List<ReviewEvent>> historyOf = events
                .findByKindAndSubjectIdInOrderByAtAscIdAsc(reviewable.kind(), ids).stream()
                .collect(Collectors.groupingBy(ReviewEvent::getSubjectId));

        List<ModerationItemResponse> items = submissions.stream()
                .sorted(Comparator.comparing(Submission::createdAt).thenComparing(Submission::id).reversed())
                .map(submission -> item(reviewable.kind(), submission, reviewOf.get(submission.id()),
                        historyOf.getOrDefault(submission.id(), List.of())))
                .toList();
        return new ModerationOverviewResponse(
                new AiStatusResponse(aiCheck.enabled(), properties.moderation().model()),
                ModerationRulesResponse.of(rulesService.of(challenge.getId())),
                items);
    }

    private static ModerationItemResponse item(String kind, Submission submission, Review review, List<ReviewEvent> history) {
        return new ModerationItemResponse(
                kind,
                submission.id(),
                submission.text(),
                submission.pictureFile() == null ? null : PictureStorage.DESK_ADDRESS + submission.pictureFile(),
                submission.status(),
                submission.createdAt(),
                review != null && review.isChecking(),
                AiAdviceResponse.of(review),
                review == null ? null : review.getDecidedBy(),
                review == null ? null : review.getDecidedByName(),
                review == null ? null : review.getDecidedAt(),
                history.stream().map(HistoryEntryResponse::of).toList());
    }
}

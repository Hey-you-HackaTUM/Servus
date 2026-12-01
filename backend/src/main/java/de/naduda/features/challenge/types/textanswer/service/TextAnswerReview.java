package de.naduda.features.challenge.types.textanswer.service;

import java.time.Clock;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import org.apache.commons.lang3.StringUtils;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.types.textanswer.model.TextAnswer;
import de.naduda.features.challenge.types.textanswer.model.TextAnswerChallenge;
import de.naduda.features.challenge.types.textanswer.repository.TextAnswerRepository;
import de.naduda.features.moderation.model.Submission;
import de.naduda.features.moderation.model.Waiting;
import de.naduda.features.moderation.spi.Reviewable;
import de.naduda.shared.error.InvalidRequestException;
import de.naduda.shared.model.SubmissionStatus;
import lombok.RequiredArgsConstructor;

/** Text answers, as the review sees them. */
@Component
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TextAnswerReview implements Reviewable {

    /** So many approved and so many rejected answers of a challenge the quest desk lists. */
    private static final int DECIDED_LISTED = 200;

    private final TextAnswerRepository answers;
    private final Clock clock;

    @Override
    public String kind() {
        return TextAnswer.KIND;
    }

    @Override
    public Class<? extends Challenge> challengeClass() {
        return TextAnswerChallenge.class;
    }

    @Override
    public Optional<Submission> findSubmission(Long id) {
        return answers.findById(id).map(TextAnswerReview::submission);
    }

    /** Everything that waits, and the most recently approved and rejected answers. */
    @Override
    public List<Submission> findSubmissions(Long challengeId) {
        return Stream.of(
                listed(challengeId, SubmissionStatus.PENDING, TextAnswerService.MAX_PENDING),
                listed(challengeId, SubmissionStatus.APPROVED, DECIDED_LISTED),
                listed(challengeId, SubmissionStatus.REJECTED, DECIDED_LISTED))
                .flatMap(List::stream).map(TextAnswerReview::submission).toList();
    }

    @Override
    public List<Waiting> countWaiting() {
        return answers.countWaiting();
    }

    @Override
    @Transactional
    public void setStatus(Long id, SubmissionStatus status, String correctedText) {
        Optional<TextAnswer> found = answers.findById(id);
        if (found.isEmpty()) {
            return;
        }
        if (correctedText != null) {
            String text = StringUtils.normalizeSpace(correctedText);
            if (text.length() < TextAnswer.MIN_LENGTH || text.length() > TextAnswer.MAX_LENGTH) {
                throw new InvalidRequestException("An answer has %d to %d characters"
                        .formatted(TextAnswer.MIN_LENGTH, TextAnswer.MAX_LENGTH));
            }
            found.get().setText(text);
        }
        found.get().moveTo(status, clock.instant());
    }

    private List<TextAnswer> listed(Long challengeId, SubmissionStatus status, int limit) {
        return answers.findByChallengeIdAndStatusOrderByStatusChangedAtDescIdDesc(challengeId, status, Limit.of(limit));
    }

    private static Submission submission(TextAnswer answer) {
        return new Submission(answer.getId(), answer.getChallengeId(), answer.getText(), answer.getStatus(),
                answer.getCreatedAt(), null);
    }
}

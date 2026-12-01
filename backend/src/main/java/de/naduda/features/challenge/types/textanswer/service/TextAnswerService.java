package de.naduda.features.challenge.types.textanswer.service;

import java.time.Clock;
import java.util.List;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.types.textanswer.dto.TextAnswerResponse;
import de.naduda.features.challenge.types.textanswer.dto.TextAnswerResults;
import de.naduda.features.challenge.types.textanswer.model.TextAnswer;
import de.naduda.features.challenge.types.textanswer.model.TextAnswerChallenge;
import de.naduda.features.challenge.types.textanswer.repository.TextAnswerChallengeRepository;
import de.naduda.features.challenge.types.textanswer.repository.TextAnswerRepository;
import de.naduda.features.moderation.model.Actor;
import de.naduda.features.moderation.service.SubmissionIntakeService;
import de.naduda.shared.error.NotFoundException;
import de.naduda.shared.error.QueueFullException;
import de.naduda.shared.model.SubmissionStatus;
import lombok.RequiredArgsConstructor;

/** Text-answer challenges: people send a short text, and it is public only after it was approved. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TextAnswerService {

    /** More answers than this may not wait for their review in one challenge. */
    public static final int MAX_PENDING = 300;
    /** So many approved answers a challenge shows. */
    public static final int SHOWN = 60;

    private final TextAnswerChallengeRepository challenges;
    private final TextAnswerRepository answers;
    private final SubmissionIntakeService intake;
    private final Clock clock;

    /** Stores an answer for review. */
    @Transactional
    public void submit(String slug, String text) {
        TextAnswerChallenge challenge = require(slug);
        challenge.ensureLive();
        if (answers.countByChallengeIdAndStatus(challenge.getId(), SubmissionStatus.PENDING) >= MAX_PENDING) {
            throw new QueueFullException("The review queue is full. Try again later.");
        }
        TextAnswer answer = answers.save(new TextAnswer(challenge.getId(), text, clock.instant()));
        intake.submitted(TextAnswer.KIND, answer.getId(), challenge.getId(), Actor.VISITOR);
    }

    public TextAnswerResults resultsOf(TextAnswerChallenge challenge) {
        List<TextAnswerResponse> shown = answers
                .findByChallengeIdAndStatusOrderByStatusChangedAtDescIdDesc(
                        challenge.getId(), SubmissionStatus.APPROVED, Limit.of(SHOWN))
                .stream().map(TextAnswerResponse::of).toList();
        long total = answers.countByChallengeIdAndStatus(challenge.getId(), SubmissionStatus.APPROVED);
        return new TextAnswerResults(total, shown);
    }

    /** For the quest desk: removes an answer for good, with its review. */
    @Transactional
    public void delete(String slug, Long id) {
        TextAnswer answer = answers.findByIdAndChallengeId(id, require(slug).getId())
                .orElseThrow(() -> new NotFoundException("Answer not found"));
        answers.delete(answer);
        intake.forget(TextAnswer.KIND, List.of(id));
    }

    /** Before a challenge is deleted: the reviews of its answers go too, the answers follow by themselves. */
    @Transactional
    public void forgetReviews(TextAnswerChallenge challenge) {
        intake.forget(TextAnswer.KIND, answers.findIds(challenge.getId()));
    }

    private TextAnswerChallenge require(String slug) {
        return challenges.findBySlug(slug).orElseThrow(() -> new NotFoundException("Challenge not found"));
    }
}

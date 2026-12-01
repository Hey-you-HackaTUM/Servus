package de.naduda.features.challenge.types.textanswer.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.naduda.features.challenge.types.textanswer.model.TextAnswer;
import de.naduda.features.moderation.model.Waiting;
import de.naduda.shared.model.SubmissionStatus;

public interface TextAnswerRepository extends JpaRepository<TextAnswer, Long> {

    long countByChallengeIdAndStatus(Long challengeId, SubmissionStatus status);

    /** The answers that got this status most recently, newest first. */
    List<TextAnswer> findByChallengeIdAndStatusOrderByStatusChangedAtDescIdDesc(
            Long challengeId, SubmissionStatus status, Limit limit);

    Optional<TextAnswer> findByIdAndChallengeId(Long id, Long challengeId);

    @Query("""
            select new de.naduda.features.moderation.model.Waiting(answer.challengeId, count(answer))
            from TextAnswer answer where answer.status = de.naduda.shared.model.SubmissionStatus.PENDING
            group by answer.challengeId
            """)
    List<Waiting> countWaiting();

    @Query("select answer.id from TextAnswer answer where answer.challengeId = :challengeId")
    List<Long> findIds(@Param("challengeId") Long challengeId);
}

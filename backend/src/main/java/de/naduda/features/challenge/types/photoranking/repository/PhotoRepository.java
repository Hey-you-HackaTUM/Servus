package de.naduda.features.challenge.types.photoranking.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.moderation.model.Waiting;
import de.naduda.shared.model.SubmissionStatus;
import jakarta.persistence.LockModeType;

public interface PhotoRepository extends JpaRepository<Photo, Long> {

    List<Photo> findByChallengeId(Long challengeId);

    List<Photo> findByChallengeIdAndStatus(Long challengeId, SubmissionStatus status);

    long countByChallengeIdAndStatus(Long challengeId, SubmissionStatus status);

    Optional<Photo> findByIdAndChallengeId(Long id, Long challengeId);

    boolean existsByFileAndStatus(String file, SubmissionStatus status);

    @Query("""
            select new de.naduda.features.moderation.model.Waiting(photo.challengeId, count(photo))
            from Photo photo where photo.status = de.naduda.shared.model.SubmissionStatus.PENDING
            group by photo.challengeId
            """)
    List<Waiting> countWaiting();

    /**
     * The photos of a duel, locked until the transaction ends, so two votes on the same photo count
     * one after the other. Always in the order of their ids, so two votes cannot block each other.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select photo from Photo photo where photo.id in :ids order by photo.id")
    List<Photo> lockAll(@Param("ids") Collection<Long> ids);
}

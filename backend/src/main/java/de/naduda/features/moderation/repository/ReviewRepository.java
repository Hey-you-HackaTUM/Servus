package de.naduda.features.moderation.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import de.naduda.features.moderation.model.Review;
import jakarta.persistence.LockModeType;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    Optional<Review> findByKindAndSubjectId(String kind, Long subjectId);

    /**
     * The review, locked until the transaction ends. The team's decision and the AI's verdict both
     * take this lock, so whichever comes second sees what the first one did.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Review> findWithLockByKindAndSubjectId(String kind, Long subjectId);

    List<Review> findByKindAndSubjectIdIn(String kind, Collection<Long> subjectIds);

    void deleteByKindAndSubjectIdIn(String kind, Collection<Long> subjectIds);
}

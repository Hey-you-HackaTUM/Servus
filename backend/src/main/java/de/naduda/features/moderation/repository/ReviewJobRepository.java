package de.naduda.features.moderation.repository;

import java.util.Collection;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import de.naduda.features.moderation.model.ReviewJob;

public interface ReviewJobRepository extends JpaRepository<ReviewJob, Long> {

    /** The oldest waiting job, locked for this transaction. Jobs another worker is taking are skipped. */
    @Query(value = "select * from review_job where state = 'WAITING' order by id limit 1 for update skip locked",
            nativeQuery = true)
    Optional<ReviewJob> lockNextWaiting();

    @Modifying
    @Query("update ReviewJob job set job.state = de.naduda.features.moderation.model.ReviewJobState.WAITING")
    void makeAllWaiting();

    void deleteByKindAndSubjectIdIn(String kind, Collection<Long> subjectIds);
}

package de.naduda.features.moderation.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.moderation.model.ReviewEvent;

public interface ReviewEventRepository extends JpaRepository<ReviewEvent, Long> {

    List<ReviewEvent> findByKindAndSubjectIdInOrderByAtAscIdAsc(String kind, Collection<Long> subjectIds);

    void deleteByKindAndSubjectIdIn(String kind, Collection<Long> subjectIds);
}

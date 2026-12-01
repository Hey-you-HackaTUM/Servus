package de.naduda.features.moderation.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.moderation.model.ModerationRules;

public interface ModerationRulesRepository extends JpaRepository<ModerationRules, Long> {
}

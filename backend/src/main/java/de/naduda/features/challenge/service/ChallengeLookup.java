package de.naduda.features.challenge.service;

import java.util.Optional;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.repository.ChallengeRepository;
import de.naduda.shared.error.NotFoundException;
import lombok.RequiredArgsConstructor;

/**
 * Finds challenges of any type. This is what other features use to get from a slug or an id to the
 * challenge. It knows no challenge type; so a type may use a feature that looks challenges up
 * (the review of submissions does) without the two depending on each other in a circle.
 */
@Component
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ChallengeLookup {

    private final ChallengeRepository challenges;

    public Challenge require(String slug) {
        return challenges.findBySlug(slug).orElseThrow(() -> new NotFoundException("Challenge not found"));
    }

    public Optional<Challenge> findById(Long id) {
        return challenges.findById(id);
    }
}

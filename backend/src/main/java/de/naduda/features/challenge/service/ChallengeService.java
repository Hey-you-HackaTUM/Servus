package de.naduda.features.challenge.service;

import java.time.Clock;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.dto.ChallengeResponse;
import de.naduda.features.challenge.dto.CreateChallengeRequest;
import de.naduda.features.challenge.dto.UpdateChallengeRequest;
import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.repository.ChallengeRepository;
import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.shared.error.CodeTakenException;
import de.naduda.shared.error.NotFoundException;

/**
 * The engine: creates, changes, describes and shows challenges of any type. What is specific to a
 * type (its settings, its results) comes from that type's handler through the registry.
 */
@Service
@Transactional(readOnly = true)
public class ChallengeService {

    private final ChallengeRepository challenges;
    private final ChallengeTypeRegistry types;
    private final Clock clock;

    public ChallengeService(ChallengeRepository challenges, ChallengeTypeRegistry types, Clock clock) {
        this.challenges = challenges;
        this.types = types;
        this.clock = clock;
    }

    public List<ChallengeResponse> findAll() {
        return challenges.findAllByOrderByCreatedAtAscIdAsc().stream().map(this::describe).toList();
    }

    public ChallengeResponse find(String slug) {
        return describe(require(slug));
    }

    public ChallengeResults results(String slug) {
        return types.resultsOf(require(slug));
    }

    @Transactional
    public ChallengeResponse create(CreateChallengeRequest request) {
        if (challenges.existsBySlug(request.slug())) {
            throw new CodeTakenException("This address is taken");
        }
        Challenge challenge = types.newChallenge(
                request.settings(), request.slug(), request.title(), request.instruction(), clock.instant());
        if (request.design() != null) {
            challenge.setDesign(request.design());
        }
        challenge.setStartsAt(request.startsAt());
        challenge.setEndsAt(request.endsAt());
        Challenge saved = challenges.save(challenge);
        types.applySettings(saved, request.settings());
        return describe(saved);
    }

    @Transactional
    public ChallengeResponse update(String slug, UpdateChallengeRequest changes) {
        Challenge challenge = require(slug);
        if (changes.title() != null) {
            challenge.setTitle(changes.title());
        }
        if (changes.instruction() != null) {
            challenge.setInstruction(changes.instruction());
        }
        if (changes.status() != null) {
            challenge.setStatus(changes.status());
        }
        if (changes.design() != null) {
            challenge.setDesign(changes.design());
        }
        if (changes.startsAt() != null) {
            challenge.setStartsAt(changes.startsAt());
        }
        if (changes.endsAt() != null) {
            challenge.setEndsAt(changes.endsAt());
        }
        if (changes.settings() != null) {
            types.applySettings(challenge, changes.settings());
        }
        return describe(challenge);
    }

    /** Removes the challenge with everything people did in it. */
    @Transactional
    public void delete(String slug) {
        challenges.delete(require(slug));
    }

    private Challenge require(String slug) {
        return challenges.findBySlug(slug).orElseThrow(() -> new NotFoundException("Challenge not found"));
    }

    private ChallengeResponse describe(Challenge challenge) {
        return ChallengeResponse.of(challenge, types.settingsOf(challenge));
    }
}

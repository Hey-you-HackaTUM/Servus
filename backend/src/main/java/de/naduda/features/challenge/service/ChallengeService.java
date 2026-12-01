package de.naduda.features.challenge.service;

import java.time.Clock;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.dto.CreateChallengeRequest;
import de.naduda.features.challenge.dto.UpdateChallengeRequest;
import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.model.ChallengeType;
import de.naduda.features.challenge.repository.ChallengeRepository;
import de.naduda.shared.error.ChallengePausedException;
import de.naduda.shared.error.CodeTakenException;
import de.naduda.shared.error.NotFoundException;

/** The challenges themselves: which exist, of which type, and whether they take input right now. */
@Service
@Transactional(readOnly = true)
public class ChallengeService {

    private final ChallengeRepository challenges;
    private final Clock clock;

    public ChallengeService(ChallengeRepository challenges, Clock clock) {
        this.challenges = challenges;
        this.clock = clock;
    }

    public List<Challenge> findAll() {
        return challenges.findAllByOrderByCreatedAtAscIdAsc();
    }

    public Challenge require(String slug) {
        return challenges.findBySlug(slug).orElseThrow(() -> new NotFoundException("Challenge not found"));
    }

    /** The challenge with this slug, if it is of this type: a poll has no check-ins to ask for. */
    public Challenge require(String slug, ChallengeType type) {
        Challenge challenge = require(slug);
        if (challenge.getType() != type) {
            throw new NotFoundException("Challenge not found");
        }
        return challenge;
    }

    /** Like {@link #require(String, ChallengeType)}, for taking part: a paused challenge takes no input. */
    public Challenge requireLive(String slug, ChallengeType type) {
        Challenge challenge = require(slug, type);
        if (challenge.isPaused()) {
            throw new ChallengePausedException("This challenge is taking a break.");
        }
        return challenge;
    }

    @Transactional
    public Challenge create(CreateChallengeRequest request) {
        if (challenges.existsBySlug(request.slug())) {
            throw new CodeTakenException("This address is taken");
        }
        Challenge challenge = new Challenge(
                request.slug(), request.type(), request.title(), request.instruction(), clock.instant());
        if (request.design() != null) {
            challenge.setDesign(request.design());
        }
        if (request.visitorUploads() != null) {
            challenge.setVisitorUploads(request.visitorUploads());
        }
        challenge.setStartsAt(request.startsAt());
        challenge.setEndsAt(request.endsAt());
        return challenges.save(challenge);
    }

    @Transactional
    public Challenge update(String slug, UpdateChallengeRequest changes) {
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
        if (changes.visitorUploads() != null) {
            challenge.setVisitorUploads(changes.visitorUploads());
        }
        if (changes.startsAt() != null) {
            challenge.setStartsAt(changes.startsAt());
        }
        if (changes.endsAt() != null) {
            challenge.setEndsAt(changes.endsAt());
        }
        return challenge;
    }

    /** Removes the challenge with everything people did in it. */
    @Transactional
    public void delete(String slug) {
        challenges.delete(require(slug));
    }
}

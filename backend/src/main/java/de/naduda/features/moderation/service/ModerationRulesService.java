package de.naduda.features.moderation.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.service.ChallengeLookup;
import de.naduda.features.moderation.dto.ModerationInfoResponse;
import de.naduda.features.moderation.dto.ModerationRulesRequest;
import de.naduda.features.moderation.dto.ModerationRulesResponse;
import de.naduda.features.moderation.model.ModerationMode;
import de.naduda.features.moderation.model.ModerationRules;
import de.naduda.features.moderation.repository.ModerationRulesRepository;
import lombok.RequiredArgsConstructor;

/** The moderation rules of each challenge: who decides, and what the organizer wants filtered. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ModerationRulesService {

    private final ModerationRulesRepository rules;
    private final ChallengeLookup challenges;
    private final Reviewables reviewables;
    private final AiCheck aiCheck;

    /** The rules of a challenge; the defaults while its organizer has not written any. */
    public ModerationRules of(Long challengeId) {
        return rules.findById(challengeId).orElseGet(() -> new ModerationRules(challengeId));
    }

    /** True if submissions of this challenge are sent to the AI. */
    public boolean usesAi(Long challengeId) {
        return aiCheck.enabled() && of(challengeId).getMode() != ModerationMode.MANUAL;
    }

    public ModerationInfoResponse info(String slug) {
        Challenge challenge = reviewedChallenge(slug);
        boolean used = usesAi(challenge.getId());
        return new ModerationInfoResponse(used, used && of(challenge.getId()).getMode() == ModerationMode.AUTO);
    }

    @Transactional
    public ModerationRulesResponse update(String slug, ModerationRulesRequest request) {
        ModerationRules changed = of(reviewedChallenge(slug).getId());
        changed.setMode(request.mode());
        changed.setGuidance(request.guidance());
        return ModerationRulesResponse.of(rules.save(changed));
    }

    /** Not found for a challenge that takes no submissions: it has nothing to moderate. */
    private Challenge reviewedChallenge(String slug) {
        Challenge challenge = challenges.require(slug);
        reviewables.forChallenge(challenge);
        return challenge;
    }
}

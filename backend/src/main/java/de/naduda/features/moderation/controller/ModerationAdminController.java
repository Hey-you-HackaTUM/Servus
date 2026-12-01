package de.naduda.features.moderation.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.moderation.dto.DecisionRequest;
import de.naduda.features.moderation.dto.ModerationOverviewResponse;
import de.naduda.features.moderation.dto.ModerationRulesRequest;
import de.naduda.features.moderation.dto.ModerationRulesResponse;
import de.naduda.features.moderation.dto.WaitingResponse;
import de.naduda.features.moderation.service.ModerationRulesService;
import de.naduda.features.moderation.service.ModerationService;
import de.naduda.infrastructure.web.DeskApi;
import de.naduda.infrastructure.web.SignedInName;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Quest desk: the rules of a challenge, everything submitted to it, and every decision. */
@DeskApi
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin")
public class ModerationAdminController {

    private final ModerationService moderationService;
    private final ModerationRulesService rulesService;

    /** The moderation rules of a challenge and everything submitted to it, newest first. */
    @GetMapping("/challenges/{slug}/moderation")
    public ModerationOverviewResponse getModeration(@PathVariable String slug) {
        return moderationService.overview(slug);
    }

    /** How many submissions wait for their review, for every challenge that has some waiting. */
    @GetMapping("/moderation/waiting")
    public List<WaitingResponse> getWaitingSubmissions() {
        return moderationService.waiting();
    }

    /** Describe the challenge and what must be filtered, and choose who decides. */
    @PutMapping("/challenges/{slug}/moderation/rules")
    public ModerationRulesResponse updateModerationRules(@PathVariable String slug,
            @Valid @RequestBody ModerationRulesRequest rules) {
        return rulesService.update(slug, rules);
    }

    /** Approve or reject a submission; kind is the kind of submission, such as text-answer. */
    @PostMapping("/moderation/{kind}/{id}/decision")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void decideSubmission(@PathVariable String kind, @PathVariable Long id, @Valid @RequestBody DecisionRequest decision,
            @SignedInName String teamMember) {
        moderationService.decide(kind, id, decision.status(), decision.text(), teamMember);
    }

    /** Ask the AI to look at a submission again. */
    @PostMapping("/moderation/{kind}/{id}/recheck")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void recheckSubmission(@PathVariable String kind, @PathVariable Long id,
            @SignedInName String teamMember) {
        moderationService.recheck(kind, id, teamMember);
    }
}

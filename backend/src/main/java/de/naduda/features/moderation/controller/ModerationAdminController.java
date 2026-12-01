package de.naduda.features.moderation.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.moderation.dto.DecisionRequest;
import de.naduda.features.moderation.dto.ModerationOverviewResponse;
import de.naduda.features.moderation.dto.ModerationRulesRequest;
import de.naduda.features.moderation.dto.ModerationRulesResponse;
import de.naduda.features.moderation.service.ModerationRulesService;
import de.naduda.features.moderation.service.ModerationService;
import de.naduda.infrastructure.web.AdminOnly;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Quest desk: the rules of a challenge, everything submitted to it, and every decision. */
@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin")
@Tag(name = "admin")
public class ModerationAdminController {

    private final ModerationService moderationService;
    private final ModerationRulesService rulesService;

    @GetMapping("/challenges/{slug}/moderation")
    @Operation(summary = "The moderation rules of a challenge and everything submitted to it, newest first")
    public ModerationOverviewResponse getModeration(@PathVariable String slug) {
        return moderationService.overview(slug);
    }

    @PutMapping("/challenges/{slug}/moderation/rules")
    @Operation(summary = "Describe the challenge and what must be filtered, and choose who decides")
    public ModerationRulesResponse updateModerationRules(@PathVariable String slug,
            @Valid @RequestBody ModerationRulesRequest rules) {
        return rulesService.update(slug, rules);
    }

    @PostMapping("/moderation/{kind}/{id}/decision")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Approve or reject a submission; kind is the kind of submission, e.g. text-answer")
    public void decideSubmission(@PathVariable String kind, @PathVariable Long id, @Valid @RequestBody DecisionRequest decision) {
        moderationService.decide(kind, id, decision.status(), decision.text());
    }

    /** The custom header makes browsers ask first, so no other website can trigger this from a team member's browser. */
    @PostMapping("/moderation/{kind}/{id}/recheck")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Ask the AI to look at a submission again")
    public void recheckSubmission(@PathVariable String kind, @PathVariable Long id,
            @RequestHeader("X-Quest-Desk") String desk) {
        moderationService.recheck(kind, id);
    }
}

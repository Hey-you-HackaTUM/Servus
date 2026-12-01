package de.naduda.features.moderation.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.moderation.dto.ModerationInfoResponse;
import de.naduda.features.moderation.service.ModerationRulesService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Tag(name = "moderation", description = "Who looks at what people submit")
public class ModerationController {

    private final ModerationRulesService rulesService;

    @GetMapping("/api/challenges/{slug}/moderation")
    @Operation(summary = "Who looks at what is submitted to this challenge: an AI, and does it decide by itself?")
    public ModerationInfoResponse getModerationInfo(@PathVariable String slug) {
        return rulesService.info(slug);
    }
}

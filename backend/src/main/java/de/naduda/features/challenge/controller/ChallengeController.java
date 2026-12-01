package de.naduda.features.challenge.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.dto.ChallengeResponse;
import de.naduda.features.challenge.service.ChallengeService;
import de.naduda.features.challenge.spi.ChallengeResults;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

/** The generic API: the same three calls work for a challenge of any type. */
@RestController
@RequestMapping("/api/challenges")
@Tag(name = "challenges")
public class ChallengeController {

    private final ChallengeService challengeService;

    public ChallengeController(ChallengeService challengeService) {
        this.challengeService = challengeService;
    }

    @GetMapping
    @Operation(summary = "All challenges")
    public List<ChallengeResponse> listChallenges() {
        return challengeService.findAll();
    }

    @GetMapping("/{slug}")
    @Operation(summary = "One challenge with its type and settings")
    public ChallengeResponse getChallenge(@PathVariable String slug) {
        return challengeService.find(slug);
    }

    @GetMapping("/{slug}/results")
    @Operation(summary = "What the challenge has to show right now; the shape depends on its type")
    public ChallengeResults getChallengeResults(@PathVariable String slug) {
        return challengeService.results(slug);
    }
}

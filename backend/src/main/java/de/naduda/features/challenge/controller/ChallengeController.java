package de.naduda.features.challenge.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.dto.ChallengeResponse;
import de.naduda.features.challenge.service.ChallengeService;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/challenges")
@Tag(name = "challenges")
public class ChallengeController {

    private final ChallengeService challengeService;

    public ChallengeController(ChallengeService challengeService) {
        this.challengeService = challengeService;
    }

    @GetMapping
    public List<ChallengeResponse> listChallenges() {
        return challengeService.findAll().stream().map(ChallengeResponse::of).toList();
    }

    @GetMapping("/{slug}")
    public ChallengeResponse getChallenge(@PathVariable String slug) {
        return ChallengeResponse.of(challengeService.require(slug));
    }
}

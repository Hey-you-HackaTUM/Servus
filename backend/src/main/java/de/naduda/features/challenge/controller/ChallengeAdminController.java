package de.naduda.features.challenge.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.dto.ChallengeResponse;
import de.naduda.features.challenge.dto.CreateChallengeRequest;
import de.naduda.features.challenge.dto.UpdateChallengeRequest;
import de.naduda.features.challenge.service.ChallengeService;
import de.naduda.infrastructure.web.AdminOnly;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@AdminOnly
@RestController
@RequestMapping("/api/admin/challenges")
@Tag(name = "admin")
public class ChallengeAdminController {

    private final ChallengeService challengeService;

    public ChallengeAdminController(ChallengeService challengeService) {
        this.challengeService = challengeService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChallengeResponse createChallenge(@Valid @RequestBody CreateChallengeRequest request) {
        return ChallengeResponse.of(challengeService.create(request));
    }

    @PatchMapping("/{slug}")
    public ChallengeResponse updateChallenge(@PathVariable String slug, @Valid @RequestBody UpdateChallengeRequest changes) {
        return ChallengeResponse.of(challengeService.update(slug, changes));
    }

    @DeleteMapping("/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteChallenge(@PathVariable String slug) {
        challengeService.delete(slug);
    }
}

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
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@AdminOnly
@RestController
@RequestMapping("/api/admin/challenges")
@RequiredArgsConstructor
public class ChallengeAdminController {

    private final ChallengeService challengeService;

    /** Create a challenge; its type follows from the settings. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChallengeResponse createChallenge(@Valid @RequestBody CreateChallengeRequest request) {
        return challengeService.create(request);
    }

    /** Change texts, status, design or the type's settings. */
    @PatchMapping("/{slug}")
    public ChallengeResponse updateChallenge(@PathVariable String slug, @Valid @RequestBody UpdateChallengeRequest changes) {
        return challengeService.update(slug, changes);
    }

    /** Delete a challenge with everything people did in it. */
    @DeleteMapping("/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteChallenge(@PathVariable String slug) {
        challengeService.delete(slug);
    }
}

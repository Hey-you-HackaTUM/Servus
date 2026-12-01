package de.naduda.features.challenge.types.poll.controller;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.types.poll.dto.PollResults;
import de.naduda.features.challenge.types.poll.dto.PollVoteRequest;
import de.naduda.features.challenge.types.poll.service.PollService;
import de.naduda.infrastructure.web.RateLimit;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/challenges/{slug}/poll/votes")
@Tag(name = "poll", description = "Challenges with a question and options to choose from")
public class PollController {

    private final PollService pollService;

    @PostMapping
    @RateLimit(action = "poll-vote", perMinute = 60)
    @Operation(summary = "Choose an option; a device has one vote, voting again changes it")
    public PollResults votePoll(@PathVariable String slug, @Valid @RequestBody PollVoteRequest vote) {
        return pollService.vote(slug, vote.optionId(), vote.voterId());
    }
}

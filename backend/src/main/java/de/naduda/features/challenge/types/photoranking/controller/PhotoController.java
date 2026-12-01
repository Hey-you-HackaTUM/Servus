package de.naduda.features.challenge.types.photoranking.controller;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import de.naduda.features.challenge.types.photoranking.dto.PhotoVoteRequest;
import de.naduda.features.challenge.types.photoranking.dto.PhotoVoteResponse;
import de.naduda.features.challenge.types.photoranking.service.PhotoService;
import de.naduda.features.challenge.types.photoranking.service.PhotoVotingService;
import de.naduda.infrastructure.web.RateLimit;
import de.naduda.shared.dto.SubmissionAcceptedResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/challenges/{slug}/photos")
@Tag(name = "photo-ranking", description = "Challenges where people choose the better of two photos")
public class PhotoController {

    private final PhotoService photoService;
    private final PhotoVotingService votingService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @RateLimit(action = "photo-upload", perMinute = 10)
    @Operation(summary = "Upload a photo; it takes part once it was approved")
    public SubmissionAcceptedResponse uploadPhoto(@PathVariable String slug, @RequestParam("image") MultipartFile image)
            throws IOException {
        photoService.upload(slug, image.getBytes());
        return SubmissionAcceptedResponse.pending();
    }

    @PostMapping("/votes")
    @RateLimit(action = "photo-vote", perMinute = 600)
    @Operation(summary = "Vote for the better of two photos; each device counts once per pair")
    public PhotoVoteResponse votePhoto(@PathVariable String slug, @Valid @RequestBody PhotoVoteRequest vote) {
        return new PhotoVoteResponse(votingService.vote(slug, vote.winnerId(), vote.loserId(), vote.voterId()));
    }
}

package de.naduda.features.challenge.types.textanswer.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.types.textanswer.dto.SubmitTextAnswerRequest;
import de.naduda.features.challenge.types.textanswer.service.TextAnswerService;
import de.naduda.infrastructure.web.RateLimit;
import de.naduda.shared.dto.SubmissionAcceptedResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/challenges/{slug}/answers")
@Tag(name = "text-answer", description = "Challenges that people answer with a short text")
public class TextAnswerController {

    private final TextAnswerService textAnswerService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @RateLimit(action = "text-answer", perMinute = 30)
    @Operation(summary = "Send an answer; it is shown once it was approved")
    public SubmissionAcceptedResponse submitAnswer(@PathVariable String slug, @Valid @RequestBody SubmitTextAnswerRequest answer) {
        textAnswerService.submit(slug, answer.text());
        return SubmissionAcceptedResponse.pending();
    }
}

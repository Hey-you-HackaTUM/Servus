package de.naduda.features.challenge.types.textanswer.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.types.textanswer.service.TextAnswerService;
import de.naduda.infrastructure.web.AdminOnly;
import lombok.RequiredArgsConstructor;

@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/challenges/{slug}/answers")
public class TextAnswerAdminController {

    private final TextAnswerService textAnswerService;

    /** Delete an answer for good, with its review. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAnswer(@PathVariable String slug, @PathVariable Long id) {
        textAnswerService.delete(slug, id);
    }
}

package de.naduda.features.challenge.types.checkin.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.types.checkin.dto.CheckInResults;
import de.naduda.features.challenge.types.checkin.service.CheckInService;
import de.naduda.infrastructure.web.RateLimit;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/challenges/{slug}/check-ins")
@Tag(name = "check-in", description = "Challenges where one tap is counted")
@RequiredArgsConstructor
public class CheckInController {

    private final CheckInService checkInService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @RateLimit(action = "check-in", perMinute = 40)
    @Operation(summary = "Count one tap")
    public CheckInResults checkIn(@PathVariable String slug) {
        return checkInService.checkIn(slug);
    }
}

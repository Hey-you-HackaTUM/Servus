package de.naduda.features.checkin.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.checkin.dto.CheckInResultsResponse;
import de.naduda.features.checkin.service.CheckInService;
import de.naduda.infrastructure.web.RateLimit;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/challenges/{slug}/check-ins")
@Tag(name = "check-ins")
public class CheckInController {

    private final CheckInService checkInService;

    public CheckInController(CheckInService checkInService) {
        this.checkInService = checkInService;
    }

    @GetMapping
    public CheckInResultsResponse getCheckIns(@PathVariable String slug) {
        return checkInService.results(slug);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @RateLimit(action = "check-in", perMinute = 40)
    public CheckInResultsResponse checkIn(@PathVariable String slug) {
        return checkInService.checkIn(slug);
    }
}

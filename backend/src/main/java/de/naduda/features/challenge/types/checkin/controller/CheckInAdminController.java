package de.naduda.features.challenge.types.checkin.controller;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.types.checkin.dto.CheckInResults;
import de.naduda.features.challenge.types.checkin.service.CheckInService;
import de.naduda.infrastructure.web.AdminOnly;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@AdminOnly
@RestController
@RequestMapping("/api/admin/challenges/{slug}/check-ins")
@Tag(name = "admin")
public class CheckInAdminController {

    private final CheckInService checkInService;

    public CheckInAdminController(CheckInService checkInService) {
        this.checkInService = checkInService;
    }

    @DeleteMapping("/latest")
    @Operation(summary = "Take back the latest tap")
    public CheckInResults undoLatestCheckIn(@PathVariable String slug) {
        return checkInService.undoLatest(slug);
    }
}

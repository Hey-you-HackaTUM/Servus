package de.naduda.features.checkin.controller;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.checkin.dto.CheckInResultsResponse;
import de.naduda.features.checkin.service.CheckInService;
import de.naduda.infrastructure.web.AdminOnly;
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
    public CheckInResultsResponse undoLatestCheckIn(@PathVariable String slug) {
        return checkInService.undoLatest(slug);
    }
}

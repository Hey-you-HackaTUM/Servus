package de.naduda.features.checkin.service;

import java.time.Clock;
import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.model.ChallengeType;
import de.naduda.features.challenge.service.ChallengeService;
import de.naduda.features.checkin.dto.CheckInResultsResponse;
import de.naduda.features.checkin.model.CheckIn;
import de.naduda.features.checkin.repository.CheckInRepository;

/** Check-in challenges: one tap is counted, the result is a total and a chart per hour. */
@Service
@Transactional(readOnly = true)
public class CheckInService {

    private final CheckInRepository checkIns;
    private final ChallengeService challengeService;
    private final Clock clock;

    public CheckInService(CheckInRepository checkIns, ChallengeService challengeService, Clock clock) {
        this.checkIns = checkIns;
        this.challengeService = challengeService;
        this.clock = clock;
    }

    public CheckInResultsResponse results(String slug) {
        return resultsOf(challengeService.require(slug, ChallengeType.CHECK_IN));
    }

    @Transactional
    public CheckInResultsResponse checkIn(String slug) {
        Challenge challenge = challengeService.requireLive(slug, ChallengeType.CHECK_IN);
        checkIns.save(new CheckIn(challenge.getId(), clock.instant()));
        return resultsOf(challenge);
    }

    /** For the quest desk: takes back a mistaken or test tap. */
    @Transactional
    public CheckInResultsResponse undoLatest(String slug) {
        Challenge challenge = challengeService.require(slug, ChallengeType.CHECK_IN);
        checkIns.findFirstByChallengeIdOrderByCreatedAtDescIdDesc(challenge.getId()).ifPresent(checkIns::delete);
        return resultsOf(challenge);
    }

    private CheckInResultsResponse resultsOf(Challenge challenge) {
        List<Instant> times = checkIns.findTimes(challenge.getId());
        Instant since = challenge.getStartsAt() != null ? challenge.getStartsAt() : challenge.getCreatedAt();
        List<Integer> hours = HourlyChart.perHour(times, since, challenge.getEndsAt(), clock.instant());
        return new CheckInResultsResponse(times.size(), since, hours);
    }
}

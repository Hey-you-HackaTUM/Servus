package de.naduda.features.challenge.types.photoranking.service;

import java.time.Clock;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.types.photoranking.model.PhotoRanking;
import de.naduda.features.challenge.types.photoranking.model.EloRating;
import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;
import de.naduda.features.challenge.types.photoranking.repository.PhotoRankingChallengeRepository;
import de.naduda.features.challenge.types.photoranking.repository.PhotoRepository;
import de.naduda.features.challenge.types.photoranking.repository.PhotoVoteRepository;
import de.naduda.shared.error.NotFoundException;
import de.naduda.shared.model.SubmissionStatus;
import lombok.RequiredArgsConstructor;

/** Voting in a photo ranking: people tap the better of two photos. */
@Service
@RequiredArgsConstructor
public class PhotoVotingService {

    private final PhotoRankingChallengeRepository challenges;
    private final PhotoRepository photos;
    private final PhotoVoteRepository votes;
    private final Clock clock;

    /** Counts a vote. False: this device already voted on this pair. */
    @Transactional
    public boolean vote(String slug, Long winnerId, Long loserId, String voterId) {
        PhotoRankingChallenge challenge = challenges.findBySlug(slug)
                .orElseThrow(() -> new NotFoundException("Challenge not found"));
        challenge.ensureLive();
        photos.lockAll(List.of(winnerId, loserId));
        List<Photo> standings = photos.findByChallengeIdAndStatus(challenge.getId(), SubmissionStatus.APPROVED);
        Photo winner = takingPart(standings, winnerId);
        Photo loser = takingPart(standings, loserId);
        if (winner == loser) {
            throw new NotFoundException("Photo not found");
        }

        int rose = PhotoRanking.placesGained(standings, winner, loser);
        boolean isNew = votes.insertIfNew(challenge.getId(), winnerId, loserId, voterId, rose, clock.instant()) == 1;
        if (isNew) {
            double gain = EloRating.gain(winner.getRating(), loser.getRating());
            winner.won(winner.getRating() + gain);
            loser.lost(loser.getRating() - gain);
        }
        return isNew;
    }

    /** Only approved photos of this challenge take part. */
    private static Photo takingPart(List<Photo> standings, Long id) {
        return standings.stream().filter(photo -> photo.getId().equals(id)).findFirst()
                .orElseThrow(() -> new NotFoundException("Photo not found"));
    }
}

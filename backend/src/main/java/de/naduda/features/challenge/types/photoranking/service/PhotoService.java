package de.naduda.features.challenge.types.photoranking.service;

import java.nio.file.Path;
import java.time.Clock;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.types.photoranking.model.PhotoRanking;
import de.naduda.features.challenge.types.photoranking.dto.AdminPhotoResponse;
import de.naduda.features.challenge.types.photoranking.dto.DuelResponse;
import de.naduda.features.challenge.types.photoranking.dto.PhotoRankingResults;
import de.naduda.features.challenge.types.photoranking.dto.PhotoResponse;
import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;
import de.naduda.features.challenge.types.photoranking.repository.PhotoRankingChallengeRepository;
import de.naduda.features.challenge.types.photoranking.repository.PhotoRepository;
import de.naduda.features.challenge.types.photoranking.repository.PhotoVoteRepository;
import de.naduda.features.moderation.model.Actor;
import de.naduda.features.moderation.service.SubmissionIntakeService;
import de.naduda.infrastructure.media.PictureStorage;
import de.naduda.shared.error.NotFoundException;
import de.naduda.shared.error.QueueFullException;
import de.naduda.shared.model.SubmissionStatus;
import lombok.RequiredArgsConstructor;

/** The photos of photo-ranking challenges: uploads, the team's photos, the ranking. Votes are counted in PhotoVotingService. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PhotoService {

    /** More photos than this may not wait for their review in one challenge. */
    public static final int MAX_PENDING = 100;

    private final PhotoRankingChallengeRepository challenges;
    private final PhotoRepository photos;
    private final PhotoVoteRepository votes;
    private final PictureStorage pictures;
    private final SubmissionIntakeService intake;
    private final Clock clock;

    /** A visitor's upload: stored for review. */
    @Transactional
    public void upload(String slug, byte[] picture) {
        PhotoRankingChallenge challenge = require(slug);
        challenge.ensureLive();
        challenge.ensureUploadsOpen();
        if (photos.countByChallengeIdAndStatus(challenge.getId(), SubmissionStatus.PENDING) >= MAX_PENDING) {
            throw new QueueFullException("The review queue is full. Try again later.");
        }
        Photo photo = photos.save(new Photo(challenge.getId(), "", pictures.store(picture), SubmissionStatus.PENDING, clock.instant()));
        intake.submitted(Photo.KIND, photo.getId(), challenge.getId(), Actor.VISITOR);
    }

    /** A photo added by the team takes part right away. */
    @Transactional
    public AdminPhotoResponse addByTeam(String slug, String title, byte[] picture) {
        PhotoRankingChallenge challenge = require(slug);
        Photo photo = photos.save(new Photo(challenge.getId(), title, pictures.store(picture), SubmissionStatus.APPROVED, clock.instant()));
        intake.submitted(Photo.KIND, photo.getId(), challenge.getId(), Actor.TEAM);
        return AdminPhotoResponse.of(photo);
    }

    /** Every photo of the challenge whatever its status, newest first. */
    public List<AdminPhotoResponse> findAll(String slug) {
        return photos.findByChallengeId(require(slug).getId()).stream()
                .sorted(Comparator.comparing(Photo::getCreatedAt).thenComparing(Photo::getId).reversed())
                .map(AdminPhotoResponse::of).toList();
    }

    @Transactional
    public AdminPhotoResponse rename(String slug, Long id, String title) {
        Photo photo = requirePhoto(slug, id);
        photo.setTitle(title);
        return AdminPhotoResponse.of(photo);
    }

    /** Removes a photo for good, with its picture and its review. Votes it took part in stay counted. */
    @Transactional
    public void delete(String slug, Long id) {
        Photo photo = requirePhoto(slug, id);
        photos.delete(photo);
        intake.forget(Photo.KIND, List.of(id));
        pictures.removeAfterCommit(photo.getFile());
    }

    /** Before a challenge is deleted: pictures and reviews of its photos go too, the rows follow by themselves. */
    @Transactional
    public void removeAllOf(PhotoRankingChallenge challenge) {
        List<Photo> all = photos.findByChallengeId(challenge.getId());
        intake.forget(Photo.KIND, all.stream().map(Photo::getId).toList());
        all.forEach(photo -> pictures.removeAfterCommit(photo.getFile()));
    }

    public PhotoRankingResults resultsOf(PhotoRankingChallenge challenge) {
        List<Photo> approved = photos.findByChallengeIdAndStatus(challenge.getId(), SubmissionStatus.APPROVED);
        return new PhotoRankingResults(
                votes.countByChallengeId(challenge.getId()),
                PhotoRanking.bestFirst(approved).stream().map(PhotoResponse::of).toList(),
                votes.findFirstByChallengeIdOrderByCreatedAtDescIdDesc(challenge.getId()).map(DuelResponse::of).orElse(null));
    }

    /** The file of a picture, only once its photo is approved. */
    public Path publicPicture(String name) {
        return pictures.pathOf(name)
                .filter(path -> photos.existsByFileAndStatus(name, SubmissionStatus.APPROVED))
                .orElseThrow(() -> new NotFoundException("Picture not found"));
    }

    private PhotoRankingChallenge require(String slug) {
        return challenges.findBySlug(slug).orElseThrow(() -> new NotFoundException("Challenge not found"));
    }

    private Photo requirePhoto(String slug, Long id) {
        return photos.findByIdAndChallengeId(id, require(slug).getId())
                .orElseThrow(() -> new NotFoundException("Photo not found"));
    }
}

package de.naduda.features.challenge.types.photoranking;

import static org.assertj.core.api.Assertions.assertThat;

import java.awt.image.BufferedImage;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;
import de.naduda.TestPictures;

class PhotoRankingApiTest extends IntegrationTest {

    private static final String PHOTOS = "/api/challenges/memes/photos";
    private static final String VOTES = "/api/challenges/memes/photos/votes";
    private static final String RESULTS = "/api/challenges/memes/results";
    private static final String DESK = "/api/admin/challenges/memes/photos";
    private static final byte[] PICTURE = TestPictures.png(40, 30);

    private static String vote(int winner, int loser, String voter) {
        return "{\"winnerId\": %d, \"loserId\": %d, \"voterId\": \"%s\"}".formatted(winner, loser, voter);
    }

    /** Creates the challenge with so many photos added by the team; their ids are 1, 2, 3 ... */
    private void memesWithPhotos(int count) {
        createPhotoRanking("memes");
        for (int photo = 0; photo < count; photo++) {
            assertThat(uploadAsTeam(DESK, "", PICTURE)).hasStatus(201);
        }
    }

    /** The address under which the desk sees the picture of a photo. */
    private String deskPicture(int index) {
        return jdbc.queryForObject("select '/api/admin/media/' || file from photo order by id offset ? limit 1", String.class, index);
    }

    private String publicPicture(int index) {
        return deskPicture(index).replace("/api/admin/media/", "/api/media/");
    }

    @Test
    void photosAddedByTheTeamTakePartRightAway() {
        createPhotoRanking("memes");

        assertThat(uploadAsTeam(DESK, "  Monday   morning ", PICTURE)).hasStatus(201)
                .bodyJson().extractingPath("$.status").isEqualTo("APPROVED");
        uploadAsTeam(DESK, "", PICTURE);

        assertThat(get(RESULTS)).hasStatusOk().bodyJson().extractingPath("$.type").isEqualTo("photo-ranking");
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos.length()").isEqualTo(2);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.votes").isEqualTo(0);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.lastDuel").isNull();
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[0].src").isEqualTo(publicPicture(0));
        assertThat(get(RESULTS)).bodyJson().doesNotHavePath("$.photos[0].title");
        assertThat(get(DESK)).bodyJson().extractingPath("$[1].title").isEqualTo("Monday morning");
        assertThat(get("/api/challenges/memes")).bodyJson().extractingPath("$.settings.uploadsOpen").isEqualTo(true);
        assertThat(get(publicPicture(0))).hasStatusOk().hasContentType("image/jpeg")
                .hasHeader("Cache-Control", "max-age=300, public");
    }

    @Test
    void aDeviceCountsOncePerPair() {
        memesWithPhotos(2);

        assertThat(post(VOTES, vote(1, 2, "device-0001"))).hasStatusOk().bodyJson().extractingPath("$.counted").isEqualTo(true);
        assertThat(post(VOTES, vote(1, 2, "device-0001"))).bodyJson().extractingPath("$.counted").isEqualTo(false);
        assertThat(post(VOTES, vote(2, 1, "device-0001"))).bodyJson().extractingPath("$.counted").isEqualTo(false);
        assertThat(post(VOTES, vote(1, 2, "device-0002"))).bodyJson().extractingPath("$.counted").isEqualTo(true);

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.votes").isEqualTo(2);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[0].id").isEqualTo(1);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[0].wins").isEqualTo(2);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[0].duels").isEqualTo(2);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[0].score").isEqualTo(34);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[1].wins").isEqualTo(0);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[1].duels").isEqualTo(2);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.lastDuel.winnerId").isEqualTo(1);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.lastDuel.loserId").isEqualTo(2);
    }

    @Test
    void votesAtTheSameMomentAreAllCountedAndNoneTwice() throws Exception {
        memesWithPhotos(2);
        int voters = 24;
        List<Callable<String>> votes = new ArrayList<>();
        for (int voter = 0; voter < voters; voter++) {
            String body = vote(1, 2, "device-%04d".formatted(voter));
            // every device sends its vote three times at once, as a double tap or a retry would
            for (int copy = 0; copy < 3; copy++) {
                votes.add(() -> post(VOTES, body).getResponse().getContentAsString());
            }
        }

        List<String> answers = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(12)) {
            for (Future<String> answer : pool.invokeAll(votes)) {
                answers.add(answer.get());
            }
        }

        assertThat(answers).filteredOn(answer -> answer.contains("\"counted\":true")).hasSize(voters);
        assertThat(answers).filteredOn(answer -> answer.contains("\"counted\":false")).hasSize(2 * voters);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.votes").isEqualTo(voters);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[0].wins").isEqualTo(voters);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[0].duels").isEqualTo(voters);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[1].duels").isEqualTo(voters);
    }

    @Test
    void everyVoteMovesTheRanking() {
        memesWithPhotos(3);

        post(VOTES, vote(2, 1, "device-0001"));
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.lastDuel.rose").isEqualTo(0);
        post(VOTES, vote(3, 2, "device-0001"));

        // 3 won its only duel, 2 won one of two, 1 lost its only duel
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[*].id").asArray().containsExactly(3, 2, 1);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.lastDuel.rose").isEqualTo(1);
        assertThat(get(DESK)).bodyJson().extractingPath("$[?(@.id == 3)].rating").asArray().singleElement()
                .satisfies(rating -> assertThat((Double) rating).isGreaterThan(1000));
        assertThat(get(DESK)).bodyJson().extractingPath("$[?(@.id == 1)].rating").asArray().containsExactly(988.0);
    }

    @Test
    void anUploadTakesPartOnceItWasApproved() {
        createPhotoRanking("memes");
        put("/api/admin/challenges/memes/moderation/rules", "{\"mode\": \"AUTO\", \"guidance\": \"Hackathon memes.\"}");

        assertThat(upload(PHOTOS, PICTURE)).hasStatus(201).bodyJson().extractingPath("$.status").isEqualTo("PENDING");

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos.length()").isEqualTo(0);
        assertThat(get(publicPicture(0))).hasStatus(404);
        assertThat(get(deskPicture(0))).hasStatusOk().hasContentType("image/jpeg");
        assertThat(get("/api/admin/challenges/memes/moderation")).bodyJson().extractingPath("$.items[0].image").isEqualTo(deskPicture(0));

        runAiChecks();

        assertThat(ai.requests()).singleElement().satisfies(request -> {
            assertThat(request.guidance()).isEqualTo("Hackathon memes.");
            assertThat(TestPictures.read(request.jpeg()).getWidth()).isEqualTo(40);
        });
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos.length()").isEqualTo(1);
        assertThat(get(publicPicture(0))).hasStatusOk();
    }

    @Test
    void uploadsCanBeClosed() {
        createPhotoRanking("memes");
        String closed = "{\"settings\": {\"type\": \"photo-ranking\", \"uploadsOpen\": false}}";
        assertThat(patch("/api/admin/challenges/memes", closed)).hasStatusOk()
                .bodyJson().extractingPath("$.settings.uploadsOpen").isEqualTo(false);

        assertThat(upload(PHOTOS, PICTURE)).hasStatus(403)
                .bodyJson().extractingPath("$.detail").isEqualTo("Uploads are closed for this challenge.");
        assertThat(uploadAsTeam(DESK, "", PICTURE)).hasStatus(201);
    }

    @Test
    void aChallengeKeepsItsType() {
        createPhotoRanking("memes");

        assertThat(patch("/api/admin/challenges/memes", "{\"settings\": {\"type\": \"check-in\"}}")).hasStatus(400)
                .bodyJson().extractingPath("$.detail").isEqualTo("These settings belong to another challenge type");
        assertThat(patch("/api/admin/challenges/memes", "{\"settings\": {\"type\": \"photo-ranking\"}}")).hasStatusOk()
                .bodyJson().extractingPath("$.settings.uploadsOpen").isEqualTo(true);
    }

    @Test
    void onlyPicturesAreAccepted() {
        createPhotoRanking("memes");

        assertThat(upload(PHOTOS, "not a picture".getBytes(StandardCharsets.UTF_8))).hasStatus(422)
                .bodyJson().extractingPath("$.detail").isEqualTo("This file is not a readable picture");
        assertThat(mvc.post().uri(PHOTOS).multipart().exchange()).hasStatus(400);
        assertThat(uploadAsTeam(DESK, "x".repeat(61), PICTURE)).hasStatus(400);
        assertThat(upload(DESK, PICTURE)).as("without the desk's header").hasStatus(400);
        assertThat(jdbc.queryForObject("select count(*) from photo", Long.class)).isZero();
    }

    @Test
    void aLargePictureIsStoredSmallerAsJpeg() {
        createPhotoRanking("memes");

        uploadAsTeam(DESK, "", TestPictures.png(2800, 1400));

        BufferedImage stored = TestPictures.read(get(deskPicture(0)).getResponse().getContentAsByteArray());
        assertThat(stored.getWidth()).isEqualTo(1400);
        assertThat(stored.getHeight()).isEqualTo(700);
    }

    @Test
    void aPausedChallengeTakesNoUploadsAndNoVotes() {
        memesWithPhotos(2);
        patch("/api/admin/challenges/memes", "{\"status\": \"PAUSED\"}");

        assertThat(upload(PHOTOS, PICTURE)).hasStatus(409);
        assertThat(post(VOTES, vote(1, 2, "device-0001"))).hasStatus(409);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos.length()").isEqualTo(2);
    }

    @Test
    void onlyApprovedPhotosOfTheChallengeAreVotedOn() {
        memesWithPhotos(2);
        upload(PHOTOS, PICTURE);  // id 3, waits for its review
        createPhotoRanking("cats");
        uploadAsTeam("/api/admin/challenges/cats/photos", "", PICTURE);  // id 4

        assertThat(post(VOTES, vote(1, 3, "device-0001"))).as("pending").hasStatus(404)
                .bodyJson().extractingPath("$.detail").isEqualTo("Photo not found");
        assertThat(post(VOTES, vote(1, 4, "device-0001"))).as("other challenge").hasStatus(404);
        assertThat(post(VOTES, vote(1, 99, "device-0001"))).as("unknown").hasStatus(404);
        assertThat(post(VOTES, vote(1, 1, "device-0001"))).as("against itself").hasStatus(404);
        assertThat(post(VOTES, vote(1, 2, "me"))).as("voter id").hasStatus(400);
        assertThat(post("/api/challenges/nope/photos/votes", vote(1, 2, "device-0001"))).hasStatus(404);
        assertThat(get(RESULTS)).bodyJson().extractingPath("$.votes").isEqualTo(0);
    }

    @Test
    void theDeskRenamesAndDeletesPhotos() {
        memesWithPhotos(2);
        post(VOTES, vote(1, 2, "device-0001"));
        String picture = deskPicture(0);

        assertThat(patch(DESK + "/1", "{\"title\": \" Coffee   first \"}")).hasStatusOk()
                .bodyJson().extractingPath("$.title").isEqualTo("Coffee first");
        assertThat(patch(DESK + "/1", "{\"title\": \"%s\"}".formatted("x".repeat(61)))).hasStatus(400);
        assertThat(patch("/api/admin/challenges/nope/photos/1", "{\"title\": \"x\"}")).hasStatus(404);

        assertThat(delete(DESK + "/1")).hasStatus(204);

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[*].id").asArray().containsExactly(2);
        assertThat(get(RESULTS)).as("votes stay counted").bodyJson().extractingPath("$.votes").isEqualTo(1);
        assertThat(get(picture)).as("the file is gone").hasStatus(404);
        assertThat(jdbc.queryForObject("select count(*) from review_event where subject_id = 1", Long.class)).isZero();
        assertThat(delete(DESK + "/1")).hasStatus(404);
    }

    @Test
    void theTeamTakesAPhotoOutOfTheRanking() {
        memesWithPhotos(2);

        assertThat(post("/api/admin/moderation/photo/1/decision", "{\"status\": \"REJECTED\"}")).hasStatus(204);

        assertThat(get(RESULTS)).bodyJson().extractingPath("$.photos[*].id").asArray().containsExactly(2);
        assertThat(get(publicPicture(0))).hasStatus(404);
        assertThat(get(DESK)).bodyJson().extractingPath("$[1].status").isEqualTo("REJECTED");
        assertThat(post(VOTES, vote(1, 2, "device-0001"))).hasStatus(404);
    }

    @Test
    void deletingTheChallengeRemovesItsPhotosAndPictures() {
        memesWithPhotos(2);
        post(VOTES, vote(1, 2, "device-0001"));
        String picture = deskPicture(0);

        assertThat(delete("/api/admin/challenges/memes")).hasStatus(204);

        for (String table : new String[] { "photo", "photo_vote", "review", "review_event" }) {
            assertThat(jdbc.queryForObject("select count(*) from " + table, Long.class)).as(table).isZero();
        }
        assertThat(get(picture)).hasStatus(404);
    }

    @Test
    void oneAddressCannotUploadWithoutEnd() {
        createPhotoRanking("memes");
        for (int sent = 0; sent < 10; sent++) {
            assertThat(upload(PHOTOS, PICTURE)).hasStatus(201);
        }

        assertThat(upload(PHOTOS, PICTURE)).hasStatus(429);
    }
}

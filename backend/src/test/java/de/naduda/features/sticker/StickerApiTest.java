package de.naduda.features.sticker;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.IntegrationTest;

class StickerApiTest extends IntegrationTest {

    private static final String DESK = "/api/admin/stickers";

    private static String sticker(String challenge, String label, String code) {
        return "{\"challengeSlug\": \"%s\", \"label\": \"%s\", \"code\": %s}"
                .formatted(challenge, label, code == null ? "null" : "\"" + code + "\"");
    }

    @Test
    void aStickerWithItsOwnCodeOpensItsChallenge() {
        createCheckIn("morning-coffee");

        assertThat(post(DESK, sticker("morning-coffee", " Kitchen, 2nd floor ", "coffee"))).hasStatus(201)
                .bodyJson().extractingPath("$.code").isEqualTo("COFFEE");

        assertThat(get("/api/stickers/coffee")).hasStatusOk().bodyJson().extractingPath("$.challengeSlug").isEqualTo("morning-coffee");
        assertThat(get("/api/stickers/CoFFee")).bodyJson().extractingPath("$.url").isEqualTo("http://localhost:5173/coffee");
        assertThat(get("/api/stickers/coffee")).bodyJson().extractingPath("$.label").isEqualTo("Kitchen, 2nd floor");
        assertThat(get("/api/stickers/coffee")).bodyJson().doesNotHavePath("$.scans");
    }

    @Test
    void withoutACodeAStickerGetsARandomOneThatIsEasyToRead() {
        createCheckIn("morning-coffee");

        assertThat(post(DESK, sticker("morning-coffee", "", null))).hasStatus(201)
                .bodyJson().extractingPath("$.code").asString().matches("[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}");
    }

    @Test
    void aCodeIsUsedOnceAndNeverForAPageOfTheApp() {
        createCheckIn("morning-coffee");
        post(DESK, sticker("morning-coffee", "", "coffee"));

        assertThat(post(DESK, sticker("morning-coffee", "", "COFFEE"))).hasStatus(409)
                .bodyJson().extractingPath("$.detail").isEqualTo("This code is taken or reserved");
        assertThat(post(DESK, sticker("morning-coffee", "", "screen"))).hasStatus(409);
        assertThat(post(DESK, sticker("morning-coffee", "", "challenges"))).hasStatus(409);
        assertThat(post(DESK, sticker("morning-coffee", "", "a b"))).hasStatus(400);
        assertThat(post(DESK, sticker("nope", "", "tea"))).hasStatus(404);
    }

    @Test
    void scansAreCounted() {
        createCheckIn("morning-coffee");
        post(DESK, sticker("morning-coffee", "", "coffee"));

        assertThat(post("/api/stickers/coffee/scans")).hasStatus(204);
        assertThat(post("/api/stickers/COFFEE/scans")).hasStatus(204);

        assertThat(get(DESK)).bodyJson().extractingPath("$[0].scans").isEqualTo(2);
        assertThat(get(DESK)).bodyJson().extractingPath("$[0].lastScanAt").isNotNull();
    }

    @Test
    void aPausedStickerLooksLikeAnUnknownOne() {
        createCheckIn("morning-coffee");
        post(DESK, sticker("morning-coffee", "", "coffee"));

        assertThat(patch(DESK + "/coffee", "{\"active\": false}")).hasStatusOk().bodyJson().extractingPath("$.active").isEqualTo(false);

        assertThat(get("/api/stickers/coffee")).hasStatus(404).bodyJson().extractingPath("$.detail").isEqualTo("This sticker is not active");
        assertThat(post("/api/stickers/coffee/scans")).hasStatus(404);
        assertThat(get("/api/stickers/tea")).hasStatus(404).bodyJson().extractingPath("$.detail").isEqualTo("This sticker is not active");
        assertThat(get(DESK)).bodyJson().extractingPath("$[0].scans").isEqualTo(0);
    }

    @Test
    void aStickerCanPointToAnotherChallengeWithoutBeingReprinted() {
        createCheckIn("morning-coffee");
        createTextAnswer("compliments");
        post(DESK, sticker("morning-coffee", "Kitchen", "coffee"));
        post(DESK, sticker("compliments", "Entrance", "kind"));

        assertThat(patch(DESK + "/coffee", "{\"challengeSlug\": \"compliments\", \"label\": \"Hall\"}")).hasStatusOk();

        assertThat(get("/api/stickers/coffee")).bodyJson().extractingPath("$.challengeSlug").isEqualTo("compliments");
        assertThat(get("/api/stickers/coffee")).bodyJson().extractingPath("$.url").isEqualTo("http://localhost:5173/coffee");
        assertThat(get(DESK + "?challenge=compliments")).bodyJson().extractingPath("$[*].code").asArray().containsExactlyInAnyOrder("COFFEE", "KIND");
        assertThat(get(DESK + "?challenge=morning-coffee")).bodyJson().extractingPath("$.length()").isEqualTo(0);
        assertThat(patch(DESK + "/coffee", "{\"challengeSlug\": \"nope\"}")).hasStatus(404);
        assertThat(patch(DESK + "/tea", "{\"label\": \"x\"}")).hasStatus(404).bodyJson().extractingPath("$.detail").isEqualTo("Unknown sticker");
    }

    @Test
    void everyStickerHasAQrCodeWithItsAddress() {
        createCheckIn("morning-coffee");
        post(DESK, sticker("morning-coffee", "", "coffee"));
        patch(DESK + "/coffee", "{\"active\": false}");  // the code of a paused sticker can still be printed

        assertThat(get("/api/stickers/coffee/qr.svg")).hasStatusOk().hasContentTypeCompatibleWith("image/svg+xml")
                .bodyText().startsWith("<svg xmlns=\"http://www.w3.org/2000/svg\"");
        assertThat(get("/api/stickers/coffee/qr.svg")).doesNotContainHeader("Content-Disposition");
        assertThat(get("/api/stickers/Coffee/qr.svg?download=true"))
                .hasHeader("Content-Disposition", "attachment; filename=\"sticker-coffee.svg\"");
        assertThat(get("/api/stickers/tea/qr.svg")).hasStatus(404);
    }

    @Test
    void aStickerCanBePutOnTheMapMovedAndTakenOff() {
        createCheckIn("morning-coffee");
        String withPlace = "{\"challengeSlug\": \"morning-coffee\", \"label\": \"Kitchen\", \"code\": \"coffee\", \"place\": {\"latitude\": 48.2625, \"longitude\": 11.668}}";
        assertThat(post(DESK, withPlace)).hasStatus(201).bodyJson().extractingPath("$.place.latitude").isEqualTo(48.2625);
        post(DESK, sticker("morning-coffee", "", "tea"));

        assertThat(get(DESK)).bodyJson().extractingPath("$[?(@.code == 'TEA')].place").asArray().containsExactly((Object) null);
        assertThat(put(DESK + "/tea/place", "{\"latitude\": 52.52, \"longitude\": 13.405}")).hasStatusOk()
                .bodyJson().extractingPath("$.place.longitude").isEqualTo(13.405);
        assertThat(put(DESK + "/tea/place", "{\"latitude\": 91, \"longitude\": 13.405}")).as("no such latitude").hasStatus(400);
        assertThat(put(DESK + "/tea/place", "{\"latitude\": 52.52}")).as("half a place").hasStatus(400);
        assertThat(put(DESK + "/nope/place", "{\"latitude\": 52.52, \"longitude\": 13.405}")).hasStatus(404);

        assertThat(delete(DESK + "/tea/place")).hasStatusOk().bodyJson().extractingPath("$.place").isNull();
        assertThat(get("/api/stickers/coffee")).as("where a sticker hangs is not told to whoever scans it").bodyJson().doesNotHavePath("$.place");
    }

    @Test
    void everyChallengeHasAQrCodeEvenWithoutASticker() {
        createCheckIn("morning-coffee");

        assertThat(get("/api/challenges/morning-coffee/qr.svg")).hasStatusOk().hasContentTypeCompatibleWith("image/svg+xml")
                .bodyText().startsWith("<svg xmlns=\"http://www.w3.org/2000/svg\"");
        assertThat(get("/api/challenges/nope/qr.svg")).hasStatus(404);
    }

    @Test
    void deletingAChallengeRemovesItsStickers() {
        createCheckIn("morning-coffee");
        post(DESK, sticker("morning-coffee", "", "coffee"));

        delete("/api/admin/challenges/morning-coffee");

        assertThat(get("/api/stickers/coffee")).hasStatus(404);
        assertThat(get(DESK)).bodyJson().extractingPath("$.length()").isEqualTo(0);
    }
}

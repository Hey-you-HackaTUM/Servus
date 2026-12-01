package de.naduda.features.identity;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.UnsupportedEncodingException;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import com.jayway.jsonpath.JsonPath;

import de.naduda.IntegrationTest;
import jakarta.servlet.http.Cookie;

/** Signing in for real: these tests use the tokens the app gives out, not the stand-in of the other tests. */
class IdentityApiTest extends IntegrationTest {

    private static final String USERS = "/api/admin/users";
    private static final String COOKIE = "naduda_refresh";

    private static String person(String email, String role, String password) {
        return "{\"email\": \"%s\", \"name\": \"Anna Organizer\", \"role\": \"%s\", \"password\": \"%s\"}".formatted(email, role, password);
    }

    /** Adds someone through the user management, as an admin would. */
    private void addUser(String email, String role, String password) {
        assertThat(post(USERS, person(email, role, password))).hasStatus(201);
    }

    private MvcTestResult signIn(String email, String password) {
        return mvc.post().uri("/api/identity/sign-in").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"%s\", \"password\": \"%s\"}".formatted(email, password)).exchange();
    }

    private static String accessTokenOf(MvcTestResult signedIn) throws UnsupportedEncodingException {
        return JsonPath.read(signedIn.getResponse().getContentAsString(), "$.accessToken");
    }

    private MvcTestResult getAs(String accessToken, String uri) {
        return mvc.get().uri(uri).header("Authorization", "Bearer " + accessToken).exchange();
    }

    private MvcTestResult renewWith(Cookie refreshToken) {
        return mvc.post().uri("/api/identity/renewal").cookie(refreshToken).exchange();
    }

    @Test
    void signingInGivesAnAccessTokenAndARefreshCookie() throws Exception {
        addUser("Anna@Example.org", "ORGANIZER", "a-good-password");

        MvcTestResult signedIn = signIn("anna@example.org", "a-good-password");

        assertThat(signedIn).hasStatusOk().bodyJson().extractingPath("$.user.email").isEqualTo("anna@example.org");
        assertThat(signedIn).bodyJson().extractingPath("$.user.role").isEqualTo("ORGANIZER");
        assertThat(signedIn).bodyJson().extractingPath("$.expiresAt").isNotNull();
        assertThat(signedIn).bodyJson().extractingPath("$.expiresInSeconds").isEqualTo(900);
        assertThat(signedIn).bodyJson().doesNotHavePath("$.user.password");
        assertThat(signedIn).bodyJson().doesNotHavePath("$.refreshToken");
        Cookie cookie = signedIn.getResponse().getCookie(COOKIE);
        assertThat(cookie.isHttpOnly()).isTrue();
        assertThat(cookie.getPath()).isEqualTo("/api/identity");
        assertThat(cookie.getAttribute("SameSite")).isEqualTo("Strict");
        assertThat(jdbc.queryForObject("select count(*) from refresh_token where token_hash = ?", Long.class, cookie.getValue()))
                .as("the database holds a hash, not the token").isZero();

        String accessToken = accessTokenOf(signedIn);
        assertThat(getAs(accessToken, "/api/identity/me")).hasStatusOk().bodyJson().extractingPath("$.name").isEqualTo("Anna Organizer");
        assertThat(getAs(accessToken, "/api/admin/stickers")).as("the desk's API takes the token").hasStatusOk();
    }

    @Test
    void aWrongPasswordAnUnknownAddressAndAnInactivePersonGetTheSameAnswer() {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        addUser("ben@example.org", "ORGANIZER", "another-password");
        patch(USERS + "/2", "{\"active\": false}");

        for (MvcTestResult refused : new MvcTestResult[] {
                signIn("anna@example.org", "a-wrong-password"), signIn("nobody@example.org", "a-good-password"),
                signIn("ben@example.org", "another-password") }) {
            assertThat(refused).hasStatus(401).bodyJson().extractingPath("$.detail").isEqualTo("The e-mail address or the password is wrong");
            assertThat(refused.getResponse().getCookie(COOKIE)).isNull();
        }
    }

    @Test
    void theDeskNeedsAValidToken() throws Exception {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        String accessToken = accessTokenOf(signIn("anna@example.org", "a-good-password"));

        assertThat(mvc.get().uri("/api/admin/stickers")).hasStatus(401).hasContentTypeCompatibleWith("application/problem+json")
                .bodyJson().extractingPath("$.detail").isEqualTo("Sign in to use the quest desk");
        assertThat(getAs("not-a-token", "/api/admin/stickers")).hasStatus(401);
        assertThat(getAs(accessToken.substring(0, accessToken.length() - 3) + "abc", "/api/admin/stickers")).as("signature changed").hasStatus(401);
        assertThat(mvc.get().uri("/api/identity/me")).hasStatus(401);
        assertThat(mvc.get().uri("/api/challenges")).as("the public API needs none").hasStatusOk();
    }

    @Test
    void onlyAdminsManageUsers() throws Exception {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        addUser("carl@example.org", "ADMIN", "an-admin-password");
        String organizer = accessTokenOf(signIn("anna@example.org", "a-good-password"));
        String admin = accessTokenOf(signIn("carl@example.org", "an-admin-password"));

        assertThat(getAs(organizer, USERS)).hasStatus(403).bodyJson().extractingPath("$.detail").isEqualTo("Your role does not allow this");
        assertThat(getAs(organizer, "/api/admin/stickers")).hasStatusOk();
        assertThat(getAs(admin, USERS)).hasStatusOk().bodyJson().extractingPath("$[*].email").asArray()
                .containsExactly("anna@example.org", "carl@example.org");
    }

    @Test
    void aRefreshTokenRenewsTheSignInOnce() throws Exception {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        Cookie first = signIn("anna@example.org", "a-good-password").getResponse().getCookie(COOKIE);

        MvcTestResult renewed = renewWith(first);

        assertThat(renewed).hasStatusOk();
        assertThat(getAs(accessTokenOf(renewed), "/api/identity/me")).hasStatusOk();
        Cookie second = renewed.getResponse().getCookie(COOKIE);
        assertThat(second.getValue()).isNotEqualTo(first.getValue());
        assertThat(renewWith(first)).as("a token works once").hasStatus(401);
        assertThat(renewWith(second)).hasStatusOk();
        assertThat(mvc.post().uri("/api/identity/renewal")).as("without the cookie").hasStatus(401);
    }

    @Test
    void signingOutEndsTheSignInOnThisDevice() throws Exception {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        Cookie phone = signIn("anna@example.org", "a-good-password").getResponse().getCookie(COOKIE);
        Cookie laptop = signIn("anna@example.org", "a-good-password").getResponse().getCookie(COOKIE);

        MvcTestResult signedOut = mvc.post().uri("/api/identity/sign-out").cookie(phone).exchange();

        assertThat(signedOut).hasStatus(204);
        assertThat(signedOut.getResponse().getCookie(COOKIE).getMaxAge()).as("the browser forgets the cookie").isZero();
        assertThat(renewWith(phone)).hasStatus(401);
        assertThat(renewWith(laptop)).hasStatusOk();
        assertThat(mvc.post().uri("/api/identity/sign-out")).as("signing out twice is fine").hasStatus(204);
    }

    @Test
    void aNewPasswordSignsThePersonOutEverywhereElseButNotHere() throws Exception {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        MvcTestResult signedIn = signIn("anna@example.org", "a-good-password");
        String accessToken = accessTokenOf(signedIn);
        Cookie other = signIn("anna@example.org", "a-good-password").getResponse().getCookie(COOKIE);
        String change = "{\"currentPassword\": \"%s\", \"newPassword\": \"%s\"}";

        assertThat(mvc.put().uri("/api/identity/me/password").header("Authorization", "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_JSON).content(change.formatted("not-my-password", "a-better-password"))).hasStatus(400)
                .bodyJson().extractingPath("$.detail").isEqualTo("The current password is wrong");
        assertThat(mvc.put().uri("/api/identity/me/password").header("Authorization", "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_JSON).content(change.formatted("a-good-password", "short"))).hasStatus(400);
        Cookie here = signedIn.getResponse().getCookie(COOKIE);
        MvcTestResult changed = mvc.put().uri("/api/identity/me/password").header("Authorization", "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_JSON).content(change.formatted("a-good-password", "a-better-password")).exchange();

        assertThat(changed).hasStatusOk();
        assertThat(getAs(accessTokenOf(changed), "/api/identity/me")).as("this device stays signed in").hasStatusOk();
        assertThat(renewWith(changed.getResponse().getCookie(COOKIE))).hasStatusOk();
        assertThat(renewWith(here)).as("the cookie from before the change").hasStatus(401);
        assertThat(renewWith(other)).as("the other device").hasStatus(401);
        assertThat(signIn("anna@example.org", "a-good-password")).hasStatus(401);
        assertThat(signIn("anna@example.org", "a-better-password")).hasStatusOk();
    }

    @Test
    void anAdminTakesAccessAwayAndGivesNewPasswords() throws Exception {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        Cookie signedIn = signIn("anna@example.org", "a-good-password").getResponse().getCookie(COOKIE);

        assertThat(patch(USERS + "/1", "{\"active\": false}")).hasStatusOk().bodyJson().extractingPath("$.active").isEqualTo(false);
        assertThat(renewWith(signedIn)).as("signed out everywhere").hasStatus(401);
        assertThat(signIn("anna@example.org", "a-good-password")).hasStatus(401);

        assertThat(patch(USERS + "/1", "{\"active\": true, \"password\": \"a-fresh-password\", \"name\": \"Anna B.\", \"role\": \"ADMIN\"}")).hasStatusOk();
        assertThat(signIn("anna@example.org", "a-fresh-password")).hasStatusOk().bodyJson().extractingPath("$.user.role").isEqualTo("ADMIN");
        assertThat(patch(USERS + "/99", "{\"active\": false}")).hasStatus(404);
    }

    @Test
    void everyoneChangesTheirOwnNameAndAddress() throws Exception {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        addUser("ben@example.org", "ORGANIZER", "another-password");
        String accessToken = accessTokenOf(signIn("anna@example.org", "a-good-password"));

        assertThat(mvc.patch().uri("/api/identity/me").header("Authorization", "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_JSON).content("{\"name\": \"Anna B.\", \"email\": \"Anna.B@Example.org\"}"))
                .hasStatusOk().bodyJson().extractingPath("$.email").isEqualTo("anna.b@example.org");
        assertThat(mvc.patch().uri("/api/identity/me").header("Authorization", "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_JSON).content("{\"email\": \"ben@example.org\"}")).as("someone else's address").hasStatus(409);
        assertThat(mvc.patch().uri("/api/identity/me").contentType(MediaType.APPLICATION_JSON).content("{\"name\": \"x\"}")).hasStatus(401);

        assertThat(signIn("anna.b@example.org", "a-good-password")).hasStatusOk().bodyJson().extractingPath("$.user.name").isEqualTo("Anna B.");
        assertThat(signIn("anna@example.org", "a-good-password")).hasStatus(401);
    }

    @Test
    void anAdminDeletesAccountsButNotTheirOwnAndNotTheLastAdmin() throws Exception {
        addUser("carl@example.org", "ADMIN", "an-admin-password");
        addUser("anna@example.org", "ORGANIZER", "a-good-password");
        String admin = accessTokenOf(signIn("carl@example.org", "an-admin-password"));
        Cookie annasSignIn = signIn("anna@example.org", "a-good-password").getResponse().getCookie(COOKIE);

        assertThat(mvc.delete().uri(USERS + "/2").header("Authorization", "Bearer " + admin)).hasStatus(204);

        assertThat(renewWith(annasSignIn)).as("signed out everywhere").hasStatus(401);
        assertThat(signIn("anna@example.org", "a-good-password")).hasStatus(401);
        assertThat(getAs(admin, USERS)).bodyJson().extractingPath("$[*].email").asArray().containsExactly("carl@example.org");
        assertThat(mvc.delete().uri(USERS + "/1").header("Authorization", "Bearer " + admin)).as("one's own account").hasStatus(400)
                .bodyJson().extractingPath("$.detail").isEqualTo("You cannot delete the account you are signed in with");
        assertThat(mvc.delete().uri(USERS + "/99").header("Authorization", "Bearer " + admin)).hasStatus(404);
    }

    @Test
    void thereIsAlwaysAnAdminLeft() {
        addUser("carl@example.org", "ADMIN", "an-admin-password");

        assertThat(patch(USERS + "/1", "{\"active\": false}")).hasStatus(400).bodyJson().extractingPath("$.detail")
                .isEqualTo("This is the last admin; someone has to be able to manage the users");
        assertThat(patch(USERS + "/1", "{\"role\": \"ORGANIZER\"}")).hasStatus(400);

        assertThat(delete(USERS + "/1")).as("the only admin cannot be deleted").hasStatus(400);

        addUser("dora@example.org", "ADMIN", "another-admin-password");
        assertThat(patch(USERS + "/1", "{\"role\": \"ORGANIZER\"}")).hasStatusOk();
    }

    @Test
    void aUserNeedsAnAddressOfTheirOwnAndARealPassword() {
        addUser("anna@example.org", "ORGANIZER", "a-good-password");

        assertThat(post(USERS, person("ANNA@example.org", "ORGANIZER", "a-good-password"))).hasStatus(409)
                .bodyJson().extractingPath("$.detail").isEqualTo("Someone with this e-mail address exists already");
        assertThat(post(USERS, person("ben@example.org", "ORGANIZER", "short"))).hasStatus(400);
        assertThat(post(USERS, person("not an address", "ORGANIZER", "a-good-password"))).hasStatus(400);
        assertThat(post(USERS, person("ben@example.org", "EMPEROR", "a-good-password"))).hasStatus(400);
        assertThat(jdbc.queryForObject("select password_hash from app_user where id = 1", String.class))
                .as("stored as a hash").startsWith("{bcrypt}");
    }

    @Test
    void guessingPasswordsIsSlowedDown() {
        for (int attempt = 0; attempt < 10; attempt++) {
            assertThat(signIn("anna@example.org", "guess-number-" + attempt)).hasStatus(401);
        }

        assertThat(signIn("anna@example.org", "one-more-guess")).hasStatus(429);
    }
}

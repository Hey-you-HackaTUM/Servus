# Na?DuDa! · Development

Everything in this repository is written in English: code, comments, UI text, documents, commit messages.

## What you need

Docker. The backend is built and tested inside a container, so no Java has to be installed:
`backend/gradle-in-docker` runs the Gradle wrapper in a JDK container. With a JDK 25 on your
machine, `./gradlew` does the same. The frontend needs Node.js 24.

## Backend

```bash
cd backend
./gradle-in-docker build          # compiles, checks the formatting, runs all tests, builds the jar
./gradle-in-docker test --tests '*PollApiTest'
./gradle-in-docker spotlessApply  # tidies the sources (unused imports, trailing spaces)
```

The tests start their own PostgreSQL through Testcontainers and talk to the app over HTTP, as the
frontend does. Most extend `IntegrationTest`: a fake AI check, background jobs that run only when
the test says so, and requests to the desk's API sent as someone who signed in (`IdentityApiTest`
signs in for real). `ApplicationStartsTest` starts the app exactly as in
production; `ArchitectureTest` and `CodeStyleTest` check the rules described in
[architecture](ARCHITECTURE.md#backend-layout).

### The API and its documentation

With the system running (see below), http://localhost:8200/api/docs shows every endpoint and lets
you try it (for the desk's endpoints, sign in at `/api/identity/sign-in` and give the token to "Authorize"). The texts there are the Javadoc of the controllers, requests and responses: document
the code, and the API is documented.

`backend/openapi.json` is the same description as a file; the frontend's API client is generated
from it. `OpenApiExportTest` fails when the API changed and the file did not:

```bash
./gradle-in-docker test -PupdateOpenApi --tests '*OpenApiExportTest'   # rewrites openapi.json
cd ../frontend && npm run api:client                                    # regenerates the client
```

### Settings

Every setting of `backend/src/main/resources/application.yml` can be given as an environment variable.

| Variable | Meaning | Default |
|---|---|---|
| `SPRING_DATASOURCE_URL`, `..._USERNAME`, `..._PASSWORD` | The PostgreSQL database | a local database `naduda` |
| `NADUDA_PUBLIC_URL` | The public site's address; every QR code points there | `http://localhost:5173` |
| `NADUDA_DATA_DIR` | Folder for uploaded pictures | `./data` |
| `NADUDA_MODERATION_API_KEY` | Key for the AI check; empty: people review everything | empty |
| `NADUDA_MODERATION_MODEL` | The model that judges | `claude-sonnet-5-5` |
| `NADUDA_IDENTITY_FIRST_ADMIN_EMAIL`, `..._PASSWORD` | The first person who may sign in, created while there are no users | empty: nobody can sign in |
| `NADUDA_IDENTITY_TOKEN_SECRET` | Signs the access tokens (32 characters or more) | empty: a new random key at every start |

## Frontend

```bash
# database and backend on port 8080 (BACKEND_PORT in deploy/.env changes it; tell the dev server with NADUDA_BACKEND)
backend/gradle-in-docker bootJar
docker compose -f deploy/compose.yml -f deploy/compose.dev.yml up --build --detach --wait db backend

cd frontend
npm ci
npm run dev        # http://localhost:5173 (public site) and http://localhost:5173/admin.html (quest desk)
npm run lint && npm run typecheck && npm test && npm run build
```

`deploy/compose.yml` needs a `deploy/.env`; copy `deploy/.env.example` and set
`POSTGRES_PASSWORD` to anything, `PUBLIC_URL=http://localhost:5173`, and `ADMIN_EMAIL` and
`ADMIN_PASSWORD` to what you want to sign in to the desk with.

## The whole system

```bash
backend/gradle-in-docker bootJar
docker compose -f deploy/compose.yml up --build --detach --wait
deploy/check.sh http://localhost:8200
```

builds both images and starts everything as on a server: the public pages at
http://localhost:8200, the quest desk at http://localhost:8200/desk. More in [running it on a server](../deploy/README.md).

## Adding a challenge type

A type is one package in the backend and one folder in the frontend. Nothing is registered in
either: both find a type by where it lies.

### In the backend

Take `features/challenge/types/poll` as the example and create
`features/challenge/types/<yourtype>` with the same sub-packages:

1. **`model/`**: an entity that extends `Challenge`, annotated `@Entity` and
   `@DiscriminatorValue("your-type")`. That text is the type's name everywhere. Add entities for
   what people do in it.
2. **A migration** `src/main/resources/db/migration/V<next>__<your_type>.sql` for the type's own
   tables (and columns of `challenge`, which must allow null because other types leave them empty).
3. **`dto/`**: a settings record that implements `ChallengeSettings` and a results record that
   implements `ChallengeResults`, both annotated `@JsonTypeName("your-type")`, plus the requests of
   the type's own endpoints. Document the fields with `@param`: the texts appear in the API documentation.
4. **`repository/`** and **`service/`**: the rules. `ChallengeLookup.require(slug, YourChallenge.class)`
   finds a challenge of your type or answers "not found".
5. **`service/<YourType>Type`**: a `@Component` that extends
   `ChallengeType<YourChallenge, YourSettings, YourResults>` and implements its four methods.
6. **`controller/`**: what people do in the challenge, under `/api/challenges/{slug}/...`; what
   only the desk may do in a second controller annotated `@DeskApi`, under `/api/admin/...`
   (that address is what puts it behind the sign-in).
   Put `@RateLimit` on what people can repeat.
7. **Tests** in `src/test/java/.../types/<yourtype>`, through HTTP like the others.
8. Rewrite `openapi.json` and regenerate the frontend's client (see above).

Nothing else has to be touched: the engine finds the bean, the JSON mapper finds the settings and
results, the API documentation lists the new shapes, and if you got a name wrong the app says so
when it starts.

If the type takes texts or pictures from people, let them be reviewed: implement
`moderation/spi/Reviewable` for them and call `SubmissionIntakeService.submitted(...)` when one
arrives. `types/textanswer` shows it for texts, `types/photoranking` for pictures. The challenge's
moderation rules, the AI check, the desk's review and the history then work for it without more code.

### In the frontend

Take `frontend/src/challenge-types/poll` as the example and create
`frontend/src/challenge-types/<your-type>` (the folder's name is the type's name in the API):

| File | What it says |
|---|---|
| `type.ts` | Label, icon and one line about the type, for lists and the "new challenge" form |
| `desk.ts` | What the quest desk needs: the settings a new challenge starts with, its results in one line, and optionally a field for the settings, tools, and how a submission is deleted |
| `designs/default/Page.tsx` | What people do on the phone |
| `designs/default/Screen.tsx` | The scene on a big screen |
| `designs/default/Results.tsx` | The results in a narrow column, for phones and for the tiles of `/screen` |
| `components/`, `hooks/`, `lib/` | Whatever the views share |

The pages, the big screens and the desk pick all of this up through `import.meta.glob`;
`src/architecture.test.ts` checks the layout and that nothing imports a type by name.

## Adding a design

A design gives challenges of one type their own look. Add
`frontend/src/challenge-types/<type>/designs/<design>/` with any of `Page.tsx`, `Screen.tsx` and
`Results.tsx`; a view the design does not bring comes from the type's `default` design. The desk's
design picker lists the new design by itself, and a challenge uses it once its `design` says so.
`designs/coffee` (a check-in), `designs/compliment` (a text answer) and `designs/meme` (a photo
ranking) are the three challenges of hackaTUM 2026.

## Commits

Imperative subject, a body that says why, no attribution lines. One thing per commit.

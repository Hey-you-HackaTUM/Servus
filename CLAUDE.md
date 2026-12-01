# Servus (repo: hey-you) – hackaTUM 2026 · Project context

## Language rule

**English is mandatory** for everything in this repo: code, comments, identifiers, UI text, docs, commit messages, PR descriptions and issues.

## Decision (as of 2026-11-28)

We are working on the **City of Munich challenge ("Happy vibes Munich")** with our app **Servus**.

**Naming:** the product is called **Servus** in the UI, docs and pitch. **Hey you** is only the project name of the repository and organization (plus a few internal names in the code). Don't rename those.

## Setting

- hackaTUM 2026, 27–29 Nov 2026, Campus Garching. About 36 h including the pitch.
- Team of 3: two Python developers, one person for UI/UX, business case and pitch.
- The city's jury is an IT jury (Digital Government, DevOps), not a cultural department. The city cares about open source ("Public Money? Public Code!").
- The challenge text names no judging criteria, no data or APIs, and no required deliverable.
- Repo: https://github.com/Hey-you-HackaTUM/hey-you (public, organization `Hey-you-HackaTUM`).
- Prior art to keep in mind: in 2022, "Cold Cities Warm Stories" (stories tied to places, with votes and a leaderboard) came second in the city's challenge.

## Challenge text (verbatim excerpt)

> **Happy vibes Munich. Be a city hero and put a smile on Munich's citizens faces.**
> But maybe life isn't that bad. Somewhere in the city, quietly, a lot is going right. […]
> Focus on the positive: Make Munich's citizens happy, smile, don't concentrate on the negative. **Be the 'Good News Detectives' of Munich. Dig through the city to find, prove, and tell the stories nobody is headlining.** Couldn't we be the city of comedians or the city of beautiful places or…
> Surprise us with your ideas! We want you to think out of the box. Be creative!

## Our idea: Servus

**Between all the bad news, who's saying Servus to the good?** Munich says Servus to itself. 1.5 million times.

Servus turns everyday waiting time and ordinary city moments (train stations, bus stops, parks, the line at the Bürgerbüro) into little opportunities for joy, kindness and surprise. Yellow QR codes and public displays invite people to tiny, silly and heartwarming mini-quests. Nobody has to know anyone. Every contribution becomes part of a shared city-wide experience: **no individual leaderboards, no competition between citizens**, just all of Munich against its own grumpiness.

**How it works – Read it. Do it. Smile.**
1. **Discover:** spot a yellow QR code or public display and scan it.
2. **Take part:** a compliment, a meme, a vote or a little challenge. Some take seconds.
3. **Spread the joy:** see what others shared and celebrate their moments.

**hackaTUM quests:** Coffee Challenge, Compliment Board, Meme Challenge.

**Across Munich (vision):** *Stairway to Joy* (a subway display counts steps on the stairs, together up to the Zugspitze, 2,962 m) and *Compliment Relay* (a tiny task at a tram stop or bench, such as "Hold the door for someone", counted with one tap).

**Behind the experience – made by the city, shaped by its citizens:** Create (schedule quests for places and occasions), Engage (QR codes and displays), Celebrate (a shared view of the good happening around us).

**What's next:** yellow QR codes across Munich, quests at unexpected places, local businesses joining, a shared counter at the Rathaus.

**Vision:** More smiling. More kindness. More Servus. For all of Munich.

## Tech stack & code

`README.md` is the public product overview, `docs/ARCHITECTURE.md` the system design, `docs/DEVELOPMENT.md` has run commands, pages, deployment and moderation, `deploy/RECOVERY.md` recovery. Keep them in line with the code, mark ideas as ideas, and put no host names or credentials into them.

### Backend (`backend/`, Python, FastAPI)

- Dependencies: `requirements.txt` (pinned) and `requirements-dev.txt`, installed into `backend/.venv`. Run: `VALKEY_URL=memory:// uvicorn app.main:app --reload` (port 8000). Tests: `pytest`. Before a commit also `ruff check .`, `ruff format --check .` and `mypy` (strict); the CI runs all four.
- `app/config.py` holds the settings from env/`.env`. `app/router.py` puts the features' routes together; all start with `/api`.
- **Features first, the same five sub-folders in each:** `app/features/<feature>/` has `routes/` (read the request, call a service, build the schema; no rules) → `services/` (rules and use cases; raise errors from `app/shared/errors/`, never `HTTPException`) → `repositories/` (the only code that knows the feature's Valkey keys and field encoding) → `models/` (typed records as dataclasses), plus `schemas/` (Pydantic models of the API; every route declares its response model). Calls go downwards only. A feature uses another feature through its services, never its repositories.
- **Names and files:** at most one class per file. A model, schema or error file is named after its class (`meme_record.py` holds `MemeRecord`) and the folder's `__init__.py` lists the classes, so import them from the folder (`from app.features.memes.models import MemeRecord`). Services, repositories and routes are modules of functions named after the feature (`meme_service.py`, `meme_repository.py`, `meme_routes.py`); import the module and call `meme_service.board()`. No file called just `service.py`, `utils.py` or `models.py`.
- `app/infrastructure/` holds what all features share technically (database client, picture files, rate limit, error answers, health check, serving the frontend) and knows no feature; `app/shared/` holds common errors, helpers and shapes. `tests/test_architecture.py` enforces all of this. A new feature gets the same five sub-folders and is included in `app/router.py`: its routes module has a `public` and/or an `admin` router. Route function names become the generated client's function names, so renaming one changes the API description. Functions either coordinate or do the work (IOSP), but a one-liner does not get a helper of its own. Everything is annotated; no untyped `dict`. Details: `docs/ARCHITECTURE.md`.
- **Two apps:** `app.public` (internet) and `app.admin` (private network only, no login). Admin routes go into `admin_router` under `/api/admin`, never into `public_router`. `app.main` combines both for development.
- **Database:** Valkey (NoSQL, open source) through the `redis` library; key layout in `app/infrastructure/database/client.py`. Pictures are files in `DATA_DIR` and are always re-encoded (`app/infrastructure/media.py`).
- **Moderation** (`app/features/moderation/services/`): `moderation_service.py` (decisions by the team, history, what the desk sees), `submission_service.py` (handing in, approving, deleting), `ai_review_service.py` (the queue workers that run the AI check and apply clear results) and `ai_check_service.py` (Claude; the system prompt holds the rules). After changing the rules, bump `POLICY_VERSION` and run `scripts/check_moderation.py`. Fail closed: anything unclear or broken goes to a person. The AI never overrides a person’s decision. Without `ANTHROPIC_API_KEY` people review everything. **Never commit a key.**

### Frontend (`frontend/`, React + TypeScript, Vite)

- Run: `npm run dev` (port 5173; `/api` is forwarded to port 8000). Build: `npm run build`. Lint: `npm run lint`. Type check: `npm run typecheck`. Tests: `npm test` (Vitest: the pure functions, and the folder rules in `src/architecture.test.ts`).
- **Features first, the same folders in each:** `src/features/<feature>/` has `components/` (one React component per file, named after it), `hooks/` (one hook per file) and `lib/` (pure functions, types, constants, with their tests next to them); only `features/quests/` also has `mocks/` (demo data). The features mirror the backend (`challenges`, `memes`, `compliments`, `coffee`, `tags`, `moderation`) plus `quests` (quest desk and demo quests) and `screen` (event screen and phone overview). `src/shared/` (`ui/`, `hooks/`, `lib/`) is used by several features and knows none; `src/app/` puts the features together (the public router); `src/api/` holds the request function and the generated client; `src/styles/` the four stylesheets. No `index.ts` barrels, no `utils.ts`/`helpers.ts`. `src/architecture.test.ts` enforces this. The three hackaTUM challenges and every name they go by (quest id, API slug, scene, printed sticker path) are one table in `src/features/challenges/lib/challenges.ts`.
- All backend calls use the Orval-generated client in `src/api/generated/` (React Query hooks, requests via `src/api/http.ts`). Never edit it by hand. After backend route or model changes run `npm run api:generate` and commit `backend/openapi.json` plus the client.
- Two entries: `index.html` (public pages, `src/app/`) and `admin.html` (quest desk, dev: `/admin.html`). Brand shown in the UI: “Servus”.

### Releases

- `deploy/deploy.sh user@host` releases without interrupting visitors; `deploy/rollback.sh` goes back. Keep API changes additive (pages stay open for hours) and stored data readable by older releases.
- **The addresses `/meme`, `/coffee`, `/compliment` and `/screen` are printed or shown as QR codes. Never rename them**, and keep the stickers `MEME`, `COFFEE` and `COMPLIMENT` active. The server’s public address must stay the same too.

### Real and mock

- **Real:** the three hackaTUM challenges (`/meme`, `/coffee`, `/compliment`), the event screen, moderation, meme uploads, stickers and scan counts, and title, text and live/paused of those three quests in the desk.
- **Mock** (`src/features/quests/mocks/dashboardData.ts`, with a live simulation): all other quests, new quests (kept in the browser only), map numbers and the figures on the live display.

### Quest desk

  - Two modes. **Quest desk** (default) is the working tool for city staff: quest list on the left (search, filter, live/pause switch per row), editor in the same column (text, kind, place, radius, schedule, shared goal), map on the right where the edited quest's pin can be dragged and its radius is shown. (A citizen phone preview was tried and removed: it added nothing.) **Live display** is a separate full-screen view for a public screen (city hall): dark map with glowing districts, the city-wide counter, rotating moments, a QR code to join.
  - Keep the desk calm: no card grids, no live charts there. Live data belongs in the display. District zones are a soft tint, never solid fills.
  - Design follows the pitch identity (see below). Categories have no colours of their own; the icon tells them apart.
  - Map: Leaflet for markers and interaction; the basemap is OpenStreetMap vector tiles from OpenFreeMap (free, no API key) rendered by MapLibre inside Leaflet (`@maplibre/maplibre-gl-leaflet`) with our own style in `frontend/src/features/quests/lib/mapStyle.ts`. The page around it is yellow, so the map leans blue: white land, blue water, bluish main roads, cool grey parks, U-/S-Bahn stations as blue dots, buildings from zoom ~13. MapLibre's worker is registered via `setWorkerUrl` with Vite's `?worker&url` import. CARTO basemaps now require an API key, so they are not used. Districts: in the desk as blue areas on the white map (shade = quests done, white borders; blue over white stays clean), otherwise as fine blue boundary lines; on the live display only as fine boundary lines (activity shows through ripples and moments).
  - Privacy by design: locations come from the scanned sticker, never from a person.
  - Map pins: white disc, blue core with white glyph, fine black progress ring; the hovered/edited quest stays blue, grows and gets a yellow ring (no black icon on hover). Black is an accent only (New quest button, active filter, review count, zoom buttons), never large black icon blocks.
- **Moderation view** (`features/moderation/components/ModerationPanel.tsx`): everything waiting, approved or rejected, with the AI’s reason and the history. Staff can overrule any decision, take things down, or switch automatic decisions off.
- Location of a quest: "At a place" (address search, map click, open-data spot, radius for counting stickers) or "Anywhere" (no fixed spot, any sticker in Munich can lead to it). Switching to Anywhere and back restores the last place. While placing, a click on an existing quest pin means "here"; unsaved work is never dropped by clicking another pin.
- Addresses: Photon (komoot, OpenStreetMap, free, allows search-as-you-type) in `src/features/quests/lib/geocode.ts` for address search in the editor and reverse lookup when a pin is placed or dragged. Only staff-entered addresses are sent.

### Quest toolbox

- Every quest has a building block (`mechanic` in `src/features/quests/lib/quest.ts`): Check-in, Text answer, Relay (a note for the next person who scans), Poll, Meme battle, Photo ranking (this-or-that over a curated picture set from `IMAGE_SETS`, no uploads). The editor shows only the fields that block needs.
  - Meme battle (team decision): people upload their own images; voting and uploading are both optional (no "vote first", no quotas). Voting is "this or that" (pairwise, Elo-style), least-seen memes first, each meme shown once per person, skip anytime. Visitor uploads pass moderation before anyone can vote on them; the team’s uploads are live at once. Visitor uploads can be switched off per challenge (meant for the hackathon). Team uploads happen inside the meme challenge’s editor, not through a separate dashboard button. Ranking of anonymous entries only, never of people. Weekly rounds are not built yet.
- "Answers show up on" (where results appear) was removed from the editor for now; to be rethought.

### Citizen view and event screen

- **Stickers (QR tags):** a printed QR code carries `<host>/<code>`, plain paths (the hackaTUM challenges: `/meme`, `/coffee`, `/compliment`; new stickers get random 5-letter codes). The chain is **tag → quest → template**: the backend stores which quest a code opens (`app/features/tags/services/tag_service.py`), the quest’s building block is the page template, so a sticker never needs reprinting. Scans are counted per tag, with no data about the person. Codes are case-insensitive, `/s/<code>` still works, codes must not clash with app pages (`RESERVED`). QR codes come from `/api/tags/<code>/qr.svg`; `PUBLIC_URL` is the address they point to. If the backend is unreachable, `STICKER_QUEST` in the mocks is the offline fallback. The QR files in `design/hackatum/qr/` point to a placeholder address and must not be printed.
- Citizen pages: `StickerPage` (`features/tags/components/`) resolves the tag, `CitizenPage` (`features/quests/components/`) shows the quest; the real flows are `CoffeeFlow`, `ComplimentFlow` and `MemeFlow` in their features, picked by `features/challenges/components/LiveFlow.tsx`. After a challenge people are led to `/screen` (they can stay). `?q=<quest>` shows any quest with a demo switcher; the editor’s “Citizen view” opens the draft at `/s/PREVIEW`.
- The public app serves `/screen` and the sticker addresses; `/`, `/wall` and `/c/…` forward to them.
- **Event screen** (`/screen`): on wide displays three scenes rotate every 20 s (keys ← → / 1 2 3, space pauses, f full screen; `?scene=memes|coffee|kind` pins one) on a 1920×1080 stage, with the sticker’s QR code. On phones it is a scrollable overview (`features/screen/components/PhoneOverview.tsx`). Live data: `features/screen/hooks/useEventLive.ts`; fixed facts: `features/coffee/lib/coffeeFacts.ts`.
    - Meme battle: leader big, places 2–7 re-sort live, bar = share of duels won. The team uploads the memes (Discord memes only with the posters’ permission).
    - Coffee counter: one big number, silly comparisons (Maß, bathtubs, one person drinking them all), the cups stacked next to Frauenkirche → Olympiaturm → Zugspitze, coffees per hour with the 3 AM spike. Assumptions: 0.2 l and 9.5 cm per cup.
    - Compliment board: a wall of speech bubbles in our palette (our own design), new compliments pop in; each one passes moderation first.
- Mobile first: the citizen view is used on phones. Test at 320×640, 375×667, 390×844 and 430×932: no horizontal overflow, the main action visible without scrolling, both vote pictures on the first screen (stacked below 480 px, side by side above). Pictures are never cropped (`object-fit: contain` in a fixed-height box) because memes carry text at the top and bottom.

- **Open data:** `backend/scripts/fetch_open_data.py` downloads districts (Stadtbezirke), drinking fountains and Ratschbankerl from opendata.muenchen.de / geoportal.muenchen.de (dl-de/by-2.0) into `frontend/public/data/`. Re-run it to refresh the snapshots.

## Visual identity (pitch, applies to everything we build)

- Background soft yellow `#F2D874` everywhere (it keeps things soft). Structure comes from the card types, not from extra colours: outline cards for list items, blue card for the highlighted item, ink cards for stats. Blue belongs to the background (the big circle), not to the list itself. The map is the one white surface: a clean window onto the city inside an ink frame. Ink `#15171E`; accent blue `#3355B3`; white on ink/blue; `#2D3140` only as progress-bar track. No other colours, no gradients, no shadows, no neon.
- Brand mark: a big yellow speech bubble saying “Servus!” (Munich-specific), next to the title “Quest desk” with “City of Munich” below. “Hey you” is not shown in the UI.
- Quest desk (team feedback: yellow everywhere was too much, the look was too hard and tiring): white base with a slanted yellow band coming in from the right (left edge runs diagonally past mid-screen), soft white work surfaces (quest list, map, moderation) without ink frames, almost no outlines. Yellow and blue as accents (moderation count, hovered row, active filter, chosen place, flagged entry). The live display stays yellow and bold like the deck.
- Headings: Bricolage Grotesque 800, tight line-height, sentence case, max ~8 words, one key word in blue (yellow on dark/blue). Body: DM Sans. Fonts are self-hosted via `@fontsource-variable/*` (embedding Google Fonts from Google's servers was ruled a GDPR violation by LG München in 2022).
- Label pill above headlines: uppercase, letter-spaced, black pill with yellow text.
- Cards: very rounded, no shadows. Three types: ink (white text), blue (white text), outline (ink border). Progress bars: fully rounded, yellow fill on `#2D3140`.
- Phone mockups: black body, blue screen, yellow pill label, bold white headline, yellow fully rounded buttons, black mini chips.
- Motion: subtle only (cards rise in, fade). Mascot: only the team's own Münchner Kindl, never stock or photos.
- Tone: English, warm, short, a bit cheeky ("Servus").

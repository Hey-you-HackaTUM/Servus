# Hey you – hackaTUM 2026 · Project context

## Language rule

**English is mandatory** for everything in this repo: code, comments, identifiers, UI text, docs, commit messages, PR descriptions and issues.

## Decision (as of 2026-11-28)

We are working on the **City of Munich challenge ("Happy vibes Munich")** with our app **Hey you**.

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

## Our idea: Hey you

The app is called **Hey you**. The team's pitch text below is unchanged and was written under the working title "JOYQUEST".

**JOYQUEST: Munich's biggest game of "Hey, you too?"**

Big cities are full of people who pass each other every day without ever connecting. Same U-Bahn, same stairs, same bench, and yet complete strangers.

JOYQUEST turns Munich into a shared real-life game. QR codes and public digital displays lead to short, silly mini-quests that people complete together, even if they never meet. Every quest earns Joy Points, and they all go into one big city-wide counter. No leaderboards of individuals, just one goal: all of Munich against its own grumpiness.

**Example 1: The Stairway to Joy**
At selected U-Bahn stations, a display counts every step taken on the stairs instead of the escalator. Together, Munich is climbing toward a shared goal, such as the height of the Zugspitze.

**Example 2: The Compliment Relay**
A QR code on benches, at tram stops and in parks gives you a tiny task: "Hold the door for someone" or "Share a smile with a stranger." Confirm it with one tap, and the city counter goes up. A public display at Marienplatz shows how many small acts of kindness Munich has shared today. It turns everyday gestures into a city-wide game of kindness – one small moment at a time.

**Share your moments**
Every quest ends with a prompt: "Got a smile out of someone? Share it with #JoyQuest." The best moments (a staircase joke that made a whole platform laugh, a compliment that started a conversation) show up on the public displays around the city. So the game doesn't stay on the phone: it flows back into the streets, and people see that Munich is a lot friendlier than its feeds suggest.

**Our vision:** More laughter. More conversations. More "Servus" to people you've never met. For all of Munich.

### Core elements at a glance

- Entry via QR codes and public displays (U-Bahn, stops, benches, parks, Marienplatz).
- Short, silly mini-quests, confirmed with one tap.
- Points go into **one** city-wide counter. Deliberately no individual rankings.
- Shared moments come back to the displays, curated.
- "Joy Points" and "#JoyQuest" come from the old working title. Whether they stay is still open.

## Tech stack & code

Run commands are in `README.md`.

- **Backend:** Python, FastAPI, in `backend/`. Dependencies are in `requirements.txt` and `requirements-dev.txt`, installed into a venv at `backend/.venv`. Run: `uvicorn app.main:app --reload` on port 8000. Tests: `pytest`.
  - `app/main.py` holds the app and CORS, `app/config.py` the settings from env/`.env`.
  - Routes live in `app/api/routes/<name>.py` and are included in `app/api/router.py`. All routes start with `/api`.
  - `app/models/` holds the Pydantic schemas, `app/services/` the logic. Every route declares its response model.
- **Database:** Valkey (NoSQL, open source) through the `redis` library; key layout in `app/services/db.py`. Dev without a server: `VALKEY_URL=memory://`.
- **Frontend:** React + TypeScript with Vite, in `frontend/`. Run: `npm run dev` on port 5173.
  - All backend calls use the Orval-generated client in `src/api/generated/` (React Query hooks, requests via `src/api/http.ts`). Never edit it by hand. After backend route or model changes run `npm run api:generate` and commit `backend/openapi.json` plus the client. In dev mode, Vite forwards `/api` to port 8000.
  - Other folders: `src/components/`, `src/pages/`, `src/hooks/`.
- **Public pages:** `frontend/src/public/` (entry `index.html`): `/screen` and the sticker pages (`/meme`, `/coffee`, `/compliment`). Free text and visitor uploads are moderated before they appear. Brand shown in the UI: “Servus”; the app itself is called Hey you.
- **Two backend apps:** `app.public` (internet) and `app.admin` (private network only, no login). Admin routes go into `admin_router` (`app/api/router.py`) under `/api/admin`, never into `public_router`. `app.main` combines both for development.
- **Deployment:** `deploy/deploy.sh user@host` releases without interrupting visitors; `deploy/rollback.sh` goes back. Keep API changes additive and stored data readable by older releases (see `README.md`, recovery in `deploy/RECOVERY.md`).
- **City dashboard:** `frontend/src/pages/DashboardPage.tsx` + `src/components/dashboard/` (entry `admin.html`). Real (`src/hooks/useChallenges.ts`): review queue, meme manager, stickers, and texts, live/paused and counts of the three hackaTUM quests. Everything else is mock data (`src/mocks/dashboardData.ts`) with a live simulation.
  - Two modes. **Quest desk** (default) is the working tool for city staff: quest list on the left (search, filter, live/pause switch per row), editor in the same column (text, kind, place, radius, schedule, shared goal), map on the right where the edited quest's pin can be dragged and its radius is shown. (A citizen phone preview was tried and removed: it added nothing.) **Live display** is a separate full-screen view for a public screen (city hall): dark map with glowing districts, the city-wide counter, rotating moments, a QR code to join.
  - Keep the desk calm: no card grids, no live charts there. Live data belongs in the display. District zones are a soft tint, never solid fills.
  - Design follows the pitch identity (see below). Categories have no colours of their own; the icon tells them apart.
  - Map: Leaflet for markers and interaction; the basemap is OpenStreetMap vector tiles from OpenFreeMap (free, no API key) rendered by MapLibre inside Leaflet (`@maplibre/maplibre-gl-leaflet`) with our own style in `frontend/src/components/dashboard/mapStyle.ts`. The page around it is yellow, so the map leans blue: white land, blue water, bluish main roads, cool grey parks, U-/S-Bahn stations as blue dots, buildings from zoom ~13. MapLibre's worker is registered via `setWorkerUrl` with Vite's `?worker&url` import. CARTO basemaps now require an API key, so they are not used. Districts: in the desk as blue areas on the white map (shade = quests done, white borders; blue over white stays clean), otherwise as fine blue boundary lines; on the live display only as fine boundary lines (activity shows through ripples and moments).
  - Privacy by design: locations come from the scanned sticker, never from a person.
  - Map pins: white disc, blue core with white glyph, fine black progress ring; the hovered/edited quest stays blue, grows and gets a yellow ring (no black icon on hover). Black is an accent only (New quest button, active filter, review count, zoom buttons), never large black icon blocks.
- **Quest toolbox (mockup):** every quest has a building block (`mechanic` in `src/mocks/dashboardData.ts`): Check-in, Text answer, Relay (a note for the next person who scans), Poll, Meme battle, Photo ranking (this-or-that over a curated picture set from `IMAGE_SETS`, no uploads, nothing to moderate). The editor shows only the fields that block needs plus where answers show up (city displays / next person / desk only) and whether it is moderated.
  - Meme battle (team decision): people upload their own images; voting and uploading are both optional (no "vote first", no quotas). Voting is "this or that" (pairwise, Elo-style), least-seen memes first, each meme shown once per person, skip anytime. Every upload is AI-checked and approved in Review before anyone can vote on it. Weekly rounds; ranking of anonymous entries only, never of people. The mock memes use flat sample illustrations (`MemeArt`) as stand-ins for uploaded images.
  - **Stickers (QR tags):** a printed QR code carries `<host>/<code>`, plain paths, no prefix (the hackaTUM posters: `/meme`, `/coffee`, `/compliment`; new stickers get random 5-letter codes like `/k7q2m`). The chain is **tag → quest → template**: the backend stores which quest a code opens (`backend/app/services/tags.py`, stored in Valkey), the quest's building block is the page template. A sticker never needs reprinting: its quest and label can change. Scans are counted per tag (no data about the person). Codes are case-insensitive; `/s/<code>` still works for old links; codes must not clash with app pages (`RESERVED`). QR codes come from the backend (`/api/tags/<code>/qr.svg`; desk management under `/api/admin/tags`) in the same eye style as `design/gen-qr.cjs` (rounded-square finders, error correction Q). In the desk, every quest has a "QR stickers" section: make a sticker, download the SVG, see scans. `PUBLIC_URL` (backend `.env`) is the address the codes point to. If the backend is unreachable, `STICKER_QUEST` in the mocks is the offline fallback.
  - Citizen view: `src/components/citizen/` (`StickerPage` resolves the tag, `CitizenPage` shows the quest), bold pitch style. `?q=<quest>` shows any quest with a demo switcher. The editor's "Citizen view" opens the current draft via localStorage at `/s/PREVIEW`.
  - Routes: the public app (`app.public`) serves `/screen` and sticker addresses `/<code>` (`/`, `/wall` and `/c/…` forward there); the desk is `/` of the private admin app (`app.admin`, entry `admin.html`). In development the desk is `/admin.html`. The three hackaTUM quests use real data (`components/citizen/LiveFlows.tsx`, `components/screen/useEventLive.ts`); other quests are mock.
  - **hackaTUM event screen** (`/screen`, `frontend/src/pages/ScreenPage.tsx`): the prototype we show at the event. Three challenges rotate every 20 s (keys ← → / 1 2 3, space pauses, f full screen; `?scene=memes|coffee|kind` pins one, e.g. a tablet at the coffee machine). Designed on a 1920×1080 stage scaled to fit. Each scene shows the QR code of its sticker (`/meme`, `/coffee`, `/compliment`, the same addresses as the printed posters). Data and a demo simulation: `src/mocks/hackatumData.ts`, `src/components/screen/useEventLive.ts` (to be replaced by the backend).
    - Meme battle: leader big, places 2–7 re-sort live, bar = share of duels won. Starter memes (`public/memes/`, seeded in `app/services/memes.py`) can be replaced in the desk with the team's Discord memes (with permission).
    - Coffee counter: one big number, silly comparisons (Maß, bathtubs, one person drinking them all), the cups stacked next to Frauenkirche → Olympiaturm → Zugspitze, coffees per hour with the 3 AM spike. Assumptions: 0.2 l and 9.5 cm per cup.
    - Compliment board: a wall of speech bubbles in our palette (vibe of the "Sincerely, Kindness" wall, our own design), new compliments pop in; every compliment is checked in Review before it shows.
  - "Answers show up on" (where results appear) was removed from the editor for now; to be rethought.
  - Location of a quest: "At a place" (address search, map click, open-data spot, radius for counting stickers) or "Anywhere" (no fixed spot, any sticker in Munich can lead to it). Switching to Anywhere and back restores the last place. While placing, a click on an existing quest pin means "here"; unsaved work is never dropped by clicking another pin.
  - Mobile first: the citizen view is used on phones. Test at 320×640, 375×667, 390×844 and 430×932: no horizontal overflow, the main action visible without scrolling, both vote pictures on the first screen (stacked below 480 px, side by side above). Pictures are never cropped (`object-fit: contain` in a fixed-height box) because memes carry text at the top and bottom.
  - Sample memes: `frontend/public/memes/*.jpg` are generated test images in real formats (9:16, 4:5, 1:1, 16:9, 5:2). Replace them with the team's real memes (only with the posters' permission) and update `memeEntries`.
  - Addresses: Photon (komoot, OpenStreetMap, free, allows search-as-you-type) in `src/lib/geocode.ts` for address search in the editor and reverse lookup when a pin is placed or dragged. Only staff-entered addresses are sent.
- **Open data:** `backend/scripts/fetch_open_data.py` downloads districts (Stadtbezirke), drinking fountains and Ratschbankerl from opendata.muenchen.de / geoportal.muenchen.de (dl-de/by-2.0) into `frontend/public/data/`. Re-run it to refresh the snapshots.

## Visual identity (pitch, applies to everything we build)

- Background soft yellow `#F2D874` everywhere (it keeps things soft). Structure comes from the card types, not from extra colours: outline cards for list items, blue card for the highlighted item, ink cards for stats. Blue belongs to the background (the big circle), not to the list itself. The map is the one white surface: a clean window onto the city inside an ink frame. Ink `#15171E`; accent blue `#3355B3`; white on ink/blue; `#2D3140` only as progress-bar track. No other colours, no gradients, no shadows, no neon.
- Brand mark: a big yellow speech bubble saying “Servus!” (Munich-specific), next to the title “Quest desk” with “City of Munich” below. The app name is not shown in the UI for now.
- Quest desk (team feedback: yellow everywhere was too much, the look was too hard and tiring): white base with a slanted yellow band coming in from the right (left edge runs diagonally past mid-screen), soft white work surfaces (quest list, map, review) without ink frames, almost no outlines. Yellow and blue as accents (review count, hovered row, active filter, chosen place, flagged review). The live display stays yellow and bold like the deck.
- Headings: Bricolage Grotesque 800, tight line-height, sentence case, max ~8 words, one key word in blue (yellow on dark/blue). Body: DM Sans. Fonts are self-hosted via `@fontsource-variable/*` (embedding Google Fonts from Google's servers was ruled a GDPR violation by LG München in 2022).
- Label pill above headlines: uppercase, letter-spaced, black pill with yellow text.
- Cards: very rounded, no shadows. Three types: ink (white text), blue (white text), outline (ink border). Progress bars: fully rounded, yellow fill on `#2D3140`.
- Phone mockups: black body, blue screen, yellow pill label, bold white headline, yellow fully rounded buttons, black mini chips.
- Motion: subtle only (cards rise in, fade). Mascot: only the team's own Münchner Kindl, never stock or photos.
- Tone: English, warm, short, a bit cheeky ("Servus", "Hey You").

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
  - `app/models/` holds the Pydantic schemas, `app/services/` the logic.
- **Frontend:** React + TypeScript with Vite, in `frontend/`. Run: `npm run dev` on port 5173.
  - All backend calls go through `src/api/client.ts` to `/api/...`. In dev mode, Vite forwards them to port 8000 (`vite.config.ts`).
  - Other folders: `src/components/`, `src/pages/`, `src/hooks/`.

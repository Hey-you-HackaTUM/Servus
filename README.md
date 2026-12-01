![Na?DuDa!](docs/assets/naduda-banner.svg)

# Na?DuDa! 💛

**Small public challenges that make people smile.**

Someone spots a yellow QR code while waiting for a train, standing in a queue or walking through an event. They scan it, do something tiny (tap a counter, leave a kind sentence, vote for a photo) and see their part show up on a shared screen, next to everyone else's. No app, no account, no ranking of people.

> Na?DuDa! started as **Servus**, a prototype built at hackaTUM 2026 for the City of Munich challenge "Happy vibes Munich". That first version is kept as the git tag `hackatum-2026`. This repository has since become a general engine for such challenges. It is not an official service of any city.

## How it works

| | Step | What happens |
|---|---|---|
| 👀 | **Discover** | A QR code on a sticker or a public screen. |
| 💛 | **Take part** | The challenge opens in the browser. Most take a few seconds. |
| ✨ | **See it together** | Every contribution becomes part of one shared picture on the challenge's screen. |

An organizer signs in to the **quest desk** and sets a challenge up: chooses its type, writes its texts, describes what belongs on the screen and what does not, and prints stickers for it. A map in the desk shows where the stickers hang and how often each was scanned.

## Challenge types

Every challenge is of one of these types. A type decides what people do and what the screen shows; a **design** gives a challenge of that type its own look.

| Type | What people do | What everyone sees | Example |
|---|---|---|---|
| `check-in` | Tap once; a tap counts 1, or whatever the challenge says (the steps of a staircase) | A total and a chart per hour | A coffee counter at an event |
| `text-answer` | Write a short text | The approved answers | A wall of compliments |
| `poll` | Choose one of a few options | Votes per option | "What should we cook on Friday?" |
| `photo-ranking` | Tap the better of two photos, or upload one | A ranking of the photos | A meme battle |

Adding a type is adding one package in the backend and one folder in the frontend; nothing has to be registered. See [development](docs/DEVELOPMENT.md#adding-a-challenge-type).

## What is submitted is reviewed

Texts and photos are public only after a review. Each challenge has its own rules: the organizer writes down what the challenge is about and what must be filtered, and chooses who decides.

```mermaid
flowchart LR
    S["Text or photo"] --> M{"The challenge's<br/>moderation rules"}
    M -- "AI decides clear cases" --> A{"AI check"}
    M -- "AI advises" --> A
    M -- "people only" --> P["A person decides"]
    A -- "clearly fine" --> OK["Public"]
    A -- "clearly not" --> NO["Never shown"]
    A -- "unsure, or advice only" --> P
    P --> OK
    P --> NO
```

A person can overrule every decision at any time, every step is logged, and without an AI key people review everything.

## Privacy by design

- People who take part need no account, and there are no rankings of people. Only organizers sign in.
- A scan counts a number and a time per sticker, nothing about who scanned.
- The pages people open after scanning load nothing from other sites. Only the quest desk's map does: its tiles come from OpenFreeMap and its address search asks Photon (see [Requests to other services](docs/ARCHITECTURE.md#requests-to-other-services)).
- A vote stores a random ID the browser made, so a device counts once per pair or poll.
- Uploaded pictures are decoded and stored as new files, which removes metadata such as GPS positions.
- With the AI check switched on for a challenge, its submissions are sent to Anthropic's API. Real use needs a data protection review first.

## Try it

Needs Docker, nothing else.

```bash
cp deploy/.env.example deploy/.env    # set POSTGRES_PASSWORD, PUBLIC_URL=http://localhost:8200, ADMIN_EMAIL and ADMIN_PASSWORD
backend/gradle-in-docker bootJar      # builds the backend in a container; with a JDK 25: (cd backend && ./gradlew bootJar)
docker compose -f deploy/compose.yml up --build --detach --wait
```

Then open the quest desk at http://localhost:8200/desk, sign in with the admin from `.env` and create a challenge. The public pages are at http://localhost:8200 and the interactive API documentation at http://localhost:8200/api/docs.

## Documentation

| Document | Content |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | The parts of the system, the challenge engine, review, data, security |
| [Development](docs/DEVELOPMENT.md) | Building, testing, the API, adding a challenge type |
| [Running it on a server](deploy/README.md) | Containers, releases, backup and restore |
| [Import of the hackaTUM data](deploy/hackatum-import/README.md) | How the first version's data moves into this one |

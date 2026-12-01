![Servus!](docs/assets/servus-banner.svg)

# Servus 💛

**Between all the bad news, who's saying Servus to the good?**

**Munich says Servus to itself. 1.5 million times.**

Servus turns waiting time and ordinary city moments into little opportunities for joy, kindness and surprise.

> A prototype built at hackaTUM 2026 (27–29 November, Campus Garching) for the City of Munich challenge **"Happy vibes Munich"**. It is not an official City of Munich service. The repository keeps the project name `hey-you`.

## Why

We scroll through bad news. We rush from one place to another, wait for the next train, stand in line at the Bürgerbüro or kill time at a bus stop. So many everyday moments are spent wishing time would pass a little faster.

What if those moments became something to look forward to? A silly challenge. An unexpected compliment. A little reason to smile.

We believe the good deserves more room in everyday life, especially when we least expect it.

## How it works: read it, do it, smile

| | Step | What happens |
|---|---|---|
| 👀 | **Discover** | Spot a yellow QR code or a public display while waiting for your train, walking through a park or going about your day. |
| 💛 | **Take part** | Complete a tiny quest: leave a compliment, share a meme, vote for your favourites or take on a little challenge. |
| ✨ | **Spread the joy** | Your contribution becomes part of a shared experience that others can see and enjoy. |

No need to know anyone. No individual leaderboards, no competition between citizens: just all of Munich against its own grumpiness.

## What you can try: the hackaTUM edition

| Quest | What you do | What the city (here: the hackathon) sees |
|---|---|---|
| ☕ **Coffee Challenge** | Tap once for every coffee. Because surviving a hackathon deserves some appreciation. | One shared counter, silly comparisons and a stack of cups climbing past Munich's landmarks |
| 💛 **Compliment Board** | Leave some yellow love for participants, organizers, volunteers and sponsors. | A wall of speech bubbles; new compliments pop in |
| 😂 **Meme Challenge** | Share a meme, or tap the funnier of two. | A live ranking of memes, never of people |

## Imagine this across Munich

*Ideas for the next step, not built for real yet:*

- 🚶 **The Stairway to Joy:** a display at a subway station counts every step taken on the stairs instead of the escalator. Together, Munich climbs 2,962 metres, the height of the Zugspitze.
- 🌼 **The Compliment Relay:** a QR code at a tram stop or park bench asks for something tiny, such as "Hold the door for someone". One tap, and the gesture counts towards a city-wide celebration of kindness.

## Made by the city, shaped by its citizens

| | |
|---|---|
| **Create** | Quests are set up for places and occasions in the quest desk, the tool for city staff. |
| **Engage** | QR codes and public displays bring them into everyday life. |
| **Celebrate** | Contributions become a shared picture of the good happening around us. |

### High-level architecture

```mermaid
flowchart LR
    subgraph City["In the city"]
        QR["Yellow QR code"]
        Screen["Public display"]
    end
    Citizen["Citizen's phone<br/>(no app, no account)"]
    Staff["City staff"]

    subgraph Servus
        Public["Public app<br/>quests and display"]
        Desk["Quest desk<br/>private network only"]
        Store[("Quests, contributions,<br/>counters, pictures")]
        Check["Review<br/>AI check + people"]
    end

    QR -- scan --> Citizen
    Citizen <--> Public
    Public -- live updates --> Screen
    Staff <--> Desk
    Public <--> Store
    Desk <--> Store
    Store <--> Check
    Desk -- final say --> Check
```

### High-level workflow

```mermaid
flowchart TD
    A["Staff set up a quest<br/>and link it to a sticker"] --> B["Someone scans the yellow QR code"]
    B --> C["They do the tiny quest in the browser"]
    C --> D{"Free text or picture?"}
    D -- "No: tap or vote" --> G["Counts right away"]
    D -- Yes --> E{"Review"}
    E -- Clearly fine --> F["Published"]
    E -- Clearly not OK --> X["Never shown in public"]
    E -- Unsure --> H["A person decides"]
    H --> F
    H --> X
    F --> S["Public display and phones"]
    G --> S
```

The AI only decides clear cases. Anything unclear or broken goes to a person, staff can overrule every decision or switch automatic decisions off, and without an AI key people review everything.

A printed sticker only holds a short address. Which quest it opens is stored in the backend, so a sticker never has to be reprinted.

### An example: a long night at hackaTUM

*An illustrative walk-through. Alex is made up.*

1. It is 3 AM. Alex is waiting for a build to finish and spots a yellow QR code.
2. Alex scans it. The Compliment Board opens in the browser, with nothing to install and no sign-up.
3. Alex writes: *"To the volunteers refilling the snacks at night: you are the real MVPs."*
4. The compliment is checked. A clearly kind message like this one can be approved right away; in case of doubt, a person from the team looks first.
5. It pops up as a speech bubble on the event screen.
6. A volunteer walks past, reads it and smiles. They never needed to know who wrote it.

## What is real today

| Real and working | Mock-up or idea |
|---|---|
| Coffee Challenge, Compliment Board, Meme Challenge | All other quests, including Stairway to Joy and Compliment Relay |
| Event screen for large displays and phones | Map numbers and the figures on the city-wide live display |
| Review of compliments and visitor memes | Creating new quests (kept in the staff member's browser only) |
| QR stickers with anonymous scan counts | Shared city-wide counter at the Rathaus, local businesses joining in |
| In the quest desk: title, text and live/paused for the three hackaTUM quests | Scheduling and placing quests across the city (interface only) |

## Privacy and openness by design

- No accounts and no individual rankings.
- A quest's location comes from the sticker, never from tracking a person.
- Scan counts store a number and a time per sticker, nothing about who scanned.
- Uploaded pictures are re-encoded, which removes metadata such as GPS positions.
- With the AI check switched on, submitted texts and pictures are sent to Anthropic's API. Real city use needs a data protection review first.
- Built in the open with open-source building blocks and open data. Details: [architecture](docs/ARCHITECTURE.md).

## What's next

hackaTUM is just the beginning. We imagine yellow QR codes across Munich, playful quests at unexpected places, local businesses joining in and public displays celebrating the city's collective joy: a shared counter at the Rathaus, a surprise quest at your favourite tram stop, a little message that makes your day.

No pressure. No competition. Just a city making room for the good.

## Quick start

Needs Python 3 and Node.js (CI uses Python 3.14 and Node 24). No database server and no API key required.

```bash
# Terminal 1: backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
VALKEY_URL=memory:// uvicorn app.main:app --reload

# Terminal 2: frontend
cd frontend
npm install && npm run dev
```

Then open http://localhost:5173/screen (event screen), http://localhost:5173/compliment (a quest) or http://localhost:5173/admin.html (quest desk).

## Documentation

| Document | Content |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | System design, tech stack, network, data, moderation, security |
| [Development and operations](docs/DEVELOPMENT.md) | Tests, API client, pages, review setup, deployment |
| [Recovery](deploy/RECOVERY.md) | What to do when the pages are down |

## Our vision

**More smiling.**  
**More kindness.**  
**More Servus.**

For all of Munich.

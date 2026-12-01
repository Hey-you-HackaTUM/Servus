#!/usr/bin/env python3
"""Checks an import: asks the new system through its API and compares with the old system's data.

Usage:  NADUDA_EMAIL=... NADUDA_PASSWORD=... verify_import.py SNAPSHOT_DIR SITE_URL
        e.g.  verify_import.py ./snapshot http://localhost:8200

It reads the quest desk's API too, so it signs in with the e-mail address and password from the
two environment variables. Prints one line per check and ends with a failure code if anything
differs. It prints no submission texts. Only the Python standard library is needed.
"""

import collections
import functools
import hashlib
import json
import math
import os
import pathlib
import sys
import time
import urllib.error
import urllib.request

import make_import_sql as source

snapshot = pathlib.Path(sys.argv[1])
base = sys.argv[2].rstrip("/")
old = {key: value[1] for key, value in json.loads((snapshot / "data.json").read_text()).items()}
failed = []


def sign_in() -> str:
    """An access token for the quest desk's API."""
    credentials = {"email": os.environ.get("NADUDA_EMAIL", ""), "password": os.environ.get("NADUDA_PASSWORD", "")}
    request = urllib.request.Request(base + "/api/identity/sign-in", json.dumps(credentials).encode(), {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=30) as answer:
            return json.loads(answer.read())["accessToken"]
    except urllib.error.HTTPError:
        sys.exit("Signing in did not work. Set NADUDA_EMAIL and NADUDA_PASSWORD to someone who may use the quest desk.")


def open_address(path: str):
    """The desk's addresses get the access token, the public ones go as a stranger would send them."""
    headers = {"Authorization": "Bearer " + token} if path.startswith("/api/admin") else {}
    return urllib.request.urlopen(urllib.request.Request(base + path, headers=headers), timeout=30)


def get(path: str):
    with open_address(path) as answer:
        return json.loads(answer.read())


def picture(path: str) -> tuple[str | None, bytes]:
    with open_address(path) as answer:
        return answer.headers.get("Content-Type"), answer.read()


def check(name: str, passed: bool) -> None:
    print(("ok    " if passed else "WRONG ") + name)
    if not passed:
        failed.append(name)


def wilson(wins: int, duels: int) -> float:
    """The score of the old screens (frontend/src/features/memes/lib/memeScore.ts)."""
    if not duels:
        return 0
    share, z2 = wins / duels, 1.96 * 1.96
    return (share + z2 / (2 * duels) - 1.96 * math.sqrt(share * (1 - share) / duels + z2 / (4 * duels * duels))) / (1 + z2 / duels)


def old_order(a: dict, b: dict) -> int:
    """Best first as the old screens ranked: by score, then by duels, then by the id as a text."""
    by_score = wilson(int(b["wins"]), int(b["duels"])) - wilson(int(a["wins"]), int(a["duels"]))
    by_duels = int(b["duels"]) - int(a["duels"])
    return (by_score > 0) - (by_score < 0) or (by_duels > 0) - (by_duels < 0) or (a["id"] > b["id"]) - (a["id"] < b["id"])


def iso(ms: str) -> str:
    whole, rest = divmod(int(ms), 1000)
    return time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime(whole)) + (f".{rest:03d}Z" if rest else "Z")


token = sign_in()

# ---------- challenges ----------
challenges = {challenge["slug"]: challenge for challenge in get("/api/challenges")}
check("the three challenges have their types and designs",
      {slug: (c["type"], c["design"]) for slug, c in challenges.items()} == {slug: (c[0], c[1]) for slug, c in source.CHALLENGES.items()})
for slug in source.CHALLENGES:
    paused = (old.get(f"hy:challenge:{slug}") or {}).get("paused") == "1"
    check(f"{slug}: {'paused' if paused else 'live'} as before", challenges[slug]["status"] == ("PAUSED" if paused else "LIVE"))

# ---------- coffee ----------
cups = [int(cup) for cup in old.get("hy:coffee:cups", [])]
coffee = get("/api/challenges/coffee/results")
start, end, now = source.millis(source.EVENT_START), source.millis(source.EVENT_END), int(time.time() * 1000)
last = max((min(now, end - 1) - start) // 3_600_000, 0)
hours = [0] * (last + 1)
for cup in cups:
    hours[min(max((cup - start) // 3_600_000, 0), last)] += 1
check(f"coffee: {len(cups)} cups", coffee["total"] == len(cups))
check("coffee: the same bar for every hour", coffee["hours"] == hours)

# ---------- compliments ----------
board = get("/api/challenges/compliments/results")
approved = [i for i, _ in sorted(old.get("hy:compliments:approved", []), key=lambda entry: -entry[1])]
check(f"compliments: {len(approved)} approved", board["total"] == len(approved))
check("compliments: the same texts in the same order", [a["text"] for a in board["answers"]] == [old[f"hy:compliment:{i}"]["text"] for i in approved][:60])
check("compliments: the original times", [a["createdAt"] for a in board["answers"]] == [iso(old[f"hy:compliment:{i}"]["created_at"]) for i in approved][:60])

# ---------- memes ----------
memes = {meme["image"]: meme for key, meme in old.items() if key.startswith("hy:meme:")}
ranking = get("/api/challenges/memes/results")
desk = {photo["src"].rsplit("/", 1)[1]: photo for photo in get("/api/admin/challenges/memes/photos")}
shown = {photo["src"].rsplit("/", 1)[1]: photo for photo in ranking["photos"]}
is_public = {image for image, meme in memes.items() if meme.get("status") == "approved"}
check(f"memes: {old.get('hy:memes:votes', '0')} votes", ranking["votes"] == int(old.get("hy:memes:votes", 0)))
check(f"memes: {len(memes)} photos, {len(is_public)} of them public", set(desk) == set(memes) and set(shown) == is_public)
check("memes: every photo has its wins, duels and rating",
      all((desk[i]["wins"], desk[i]["duels"], desk[i]["rating"]) == (int(m["wins"]), int(m["duels"]), round(float(m["rating"]), 1)) for i, m in memes.items()))
check("memes: the score people saw", all(shown[i]["score"] == math.floor(wilson(int(memes[i]["wins"]), int(memes[i]["duels"])) * 100 + 0.5) for i in is_public))
check("memes: exactly the old ranking, ties included",
      [photo["src"].rsplit("/", 1)[1] for photo in ranking["photos"]]
      == [m["image"] for m in sorted((memes[i] for i in is_public), key=functools.cmp_to_key(old_order))])
if old.get("hy:memes:last_duel"):
    duel = json.loads(old["hy:memes:last_duel"])
    image = {meme["id"]: meme["image"] for meme in memes.values()}
    latest = ranking["lastDuel"]
    check("memes: the last duel", latest is not None and (latest["winnerId"], latest["loserId"], latest["rose"])
          == (desk[image[duel["winner"]]]["id"], desk[image[duel["loser"]]]["id"], duel["rose"]))
unchanged = True
for image in memes:
    kind, served = picture("/api/admin/media/" + image)
    unchanged &= kind == "image/jpeg" and hashlib.sha256(served).digest() == hashlib.sha256((snapshot / "uploads" / image).read_bytes()).digest()
check(f"memes: all {len(memes)} pictures are there, byte for byte", unchanged)

# ---------- stickers ----------
stickers = {sticker["code"]: sticker for sticker in get("/api/admin/stickers")}
check("stickers: the printed codes open their challenges and kept their scans",
      {code: (s["challengeSlug"], s["scans"]) for code, s in stickers.items()}
      == {code: (slug, int(old[f"hy:tag:{code}"]["scans"])) for code, slug in source.STICKERS.items()})

# ---------- reviews ----------
for slug, kind in (("compliments", "compliment"), ("memes", "meme")):
    items = get(f"/api/admin/challenges/{slug}/moderation")["items"]
    records = [value for key, value in old.items() if key.startswith(f"hy:{kind}:") and isinstance(value, dict)]
    check(f"{slug}: {len(records)} submissions with their status",
          collections.Counter(item["status"].lower() for item in items) == collections.Counter(record["status"] for record in records))
    check(f"{slug}: the AI's advice", sum(1 for item in items if item["ai"]) == sum(1 for key in old if key.startswith(f"hy:review:{kind}:")))
    check(f"{slug}: every history complete",
          collections.Counter(len(item["history"]) for item in items if item["history"])
          == collections.Counter(len(value) for key, value in old.items() if key.startswith(f"hy:reviewlog:{kind}:")))

print("\nEverything is as it was." if not failed else f"\n{len(failed)} checks failed.")
sys.exit(1 if failed else 0)

"""Fresh start for the live challenges, e.g. before the event.

Sets coffees, meme votes and scores and sticker scans to zero and deletes all compliments.
Memes (including uploads), sticker codes and the challenge texts stay. All data is dumped
first, so it can be restored with scripts/backup.py.

Usage (in backend/):  python scripts/reset_live.py --yes [--remove-starter-memes]
"""

import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings  # noqa: E402
from app.services import memes, tags  # noqa: E402
from app.services.db import client, key  # noqa: E402
from backup import dump  # noqa: E402


def reset(remove_starter_memes: bool = False) -> None:
    db = client()
    memes.seed()  # so that starter memes can't reappear afterwards
    tags.seed()

    gone = [key("coffee", "cups"), key("memes", "votes"), key("memes", "last_duel")]
    gone += [key("compliments", status) for status in ("pending", "approved", "rejected")]
    gone += list(db.scan_iter(key("review", "compliment", "*")))
    gone += list(db.scan_iter(key("reviewlog", "compliment", "*")))
    gone += list(db.scan_iter(key("compliment", "*"))) + list(db.scan_iter(key("voted", "*")))
    db.delete(*gone)

    for meme_id in db.smembers(key("memes")):
        if remove_starter_memes and meme_id.startswith("seed-"):
            memes.delete(meme_id)
        else:
            db.hset(key("meme", meme_id), mapping={"rating": memes.START_RATING, "wins": 0, "duels": 0})

    for code in db.smembers(key("tags")):
        db.hset(key("tag", code), "scans", 0)
        db.hdel(key("tag", code), "last_scan")


if __name__ == "__main__":
    options = set(sys.argv[1:])
    if "--yes" not in options or options - {"--yes", "--remove-starter-memes"}:
        sys.exit(__doc__)
    folder = settings.data_dir.parent / "backups"
    folder.mkdir(parents=True, exist_ok=True)
    saved = folder / f"before-reset-{time.strftime('%Y%m%d-%H%M%S')}.json"
    saved.write_text(json.dumps(dump()))
    print(f"Data saved to {saved}")
    reset("--remove-starter-memes" in options)
    print("Fresh start done.")

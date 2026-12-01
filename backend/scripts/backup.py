"""Dumps all app data from Valkey to a JSON file, or restores it.

Usage (in backend/):  python scripts/backup.py dump FILE
                      python scripts/backup.py restore FILE   (replaces all app data)
Uploaded pictures are files in DATA_DIR/uploads and are not part of the dump.
"""

import json
import sys
from collections.abc import Callable
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.infrastructure.database import PREFIX, Valkey, client

READ: dict[str, Callable[[Valkey, str], object]] = {
    "string": lambda db, k: db.get(k),
    "hash": lambda db, k: db.hgetall(k),
    "set": lambda db, k: sorted(db.smembers(k)),
    "zset": lambda db, k: db.zrange(k, 0, -1, withscores=True),
    "list": lambda db, k: db.lrange(k, 0, -1),
}
WRITE: dict[str, Callable[[Valkey, str, Any], object]] = {
    "string": lambda db, k, v: db.set(k, v),
    "hash": lambda db, k, v: db.hset(k, mapping=v),
    "set": lambda db, k, v: db.sadd(k, *v),
    "zset": lambda db, k, v: db.zadd(k, dict(v)),
    "list": lambda db, k, v: db.rpush(k, *v),
}


def dump() -> dict[str, list[object]]:
    db = client()
    data: dict[str, list[object]] = {}
    for k in db.scan_iter(f"{PREFIX}*"):
        if k.startswith(f"{PREFIX}voted:"):
            continue  # short-lived duplicate-vote markers
        kind = db.type(k)
        data[k] = [kind, READ[kind](db, k)]
    return data


def restore(data: dict[str, list[Any]]) -> None:
    db = client()
    old = list(db.scan_iter(f"{PREFIX}*"))
    if old:
        db.delete(*old)
    for k, (kind, value) in data.items():
        WRITE[kind](db, k, value)


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("dump", "restore"):
        sys.exit(__doc__)
    path = Path(sys.argv[2])
    if sys.argv[1] == "dump":
        path.write_text(json.dumps(dump()))
    else:
        restore(json.loads(path.read_text()))
    print(f"{sys.argv[1]}: {path}")

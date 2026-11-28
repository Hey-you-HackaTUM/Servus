"""Small in-memory rate limit against spam on the public pages.

The limits are generous on purpose: many phones in one Wi-Fi share a single IP address.
"""

import time
from collections import defaultdict, deque
from collections.abc import Callable

from fastapi import HTTPException, Request

_hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)


def client_ip(request: Request) -> str:
    # The apps only listen on localhost; Tailscale Funnel sets this header.
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[-1].strip()
    return request.client.host if request.client else "unknown"


def limit(action: str, per_minute: int) -> Callable[[Request], None]:
    def check(request: Request) -> None:
        now = time.monotonic()
        hits = _hits[(action, client_ip(request))]
        while hits and now - hits[0] > 60:
            hits.popleft()
        if len(hits) >= per_minute:
            raise HTTPException(429, "Too many requests. Try again in a minute.")
        hits.append(now)

    return check


def reset() -> None:
    _hits.clear()

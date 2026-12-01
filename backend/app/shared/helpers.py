"""Small helpers that several layers use."""

import time


def now_ms() -> int:
    """The current time in milliseconds since epoch, the unit of every stored timestamp."""
    return int(time.time() * 1000)


def one_line(value: str) -> str:
    """Collapses line breaks and repeated spaces into single spaces."""
    return " ".join(value.split())

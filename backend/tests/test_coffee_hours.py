from app.features.coffee.services.coffee_service import HOUR_MS, cups_per_hour

START, END = 10 * HOUR_MS, 15 * HOUR_MS  # a five-hour event


def test_one_bar_per_hour_since_the_start() -> None:
    now = START + 2 * HOUR_MS + 5
    assert cups_per_hour([START, START + 1, START + HOUR_MS, now], START, END, now) == [2, 1, 1]


def test_there_is_always_one_bar() -> None:
    assert cups_per_hour([], START, END, START - HOUR_MS) == [0]


def test_cups_outside_the_event_land_in_the_first_or_last_bar() -> None:
    after = END + 3 * HOUR_MS
    assert cups_per_hour([START - 1, END, after], START, END, after) == [1, 0, 0, 0, 2]

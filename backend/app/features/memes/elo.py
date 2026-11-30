"""Elo rating for the meme battle. Pure calculation: nothing here reads or stores anything."""

from collections.abc import Mapping

from app.features.memes.models import DuelOutcome

K_FACTOR = 24


def expected_score(rating: float, opponent: float) -> float:
    """The chance, between 0 and 1, that `rating` beats `opponent`."""
    return 1 / (1 + 10 ** ((opponent - rating) / 400))


def rank(meme_id: str, ratings: Mapping[str, float]) -> int:
    """How many memes are rated higher: 0 is first place."""
    return sum(1 for rating in ratings.values() if rating > ratings[meme_id])


def settle(winner_id: str, loser_id: str, winner: float, loser: float, standings: Mapping[str, float]) -> DuelOutcome:
    """The new ratings after a duel, and how many places the winner climbed.

    `winner` and `loser` are the two current ratings; `standings` holds the ratings of all memes
    that take part in the ranking. An upset moves more points than an expected win.
    """
    gain = K_FACTOR * (1 - expected_score(winner, loser))
    before = {**standings, winner_id: winner, loser_id: loser}
    after = {**before, winner_id: winner + gain, loser_id: loser - gain}
    return DuelOutcome(
        winner_rating=after[winner_id],
        loser_rating=after[loser_id],
        rose=max(rank(winner_id, before) - rank(winner_id, after), 0),
    )

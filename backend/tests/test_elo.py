import pytest

from app.features.memes.services import elo


def first_release(winner: float, loser: float) -> tuple[float, float]:
    """The arithmetic of the first release, kept as the reference: stored ratings were made with it."""
    expected = 1 / (1 + 10 ** ((float(loser) - float(winner)) / 400))
    gain = 24 * (1 - expected)
    return float(winner) + gain, float(loser) - gain


def test_equal_ratings_are_a_coin_toss() -> None:
    assert elo.expected_score(1000, 1000) == 0.5
    assert elo.expected_score(1200, 1000) + elo.expected_score(1000, 1200) == pytest.approx(1)


def test_a_duel_between_equals_moves_half_the_k_factor() -> None:
    outcome = elo.settle("a", "b", 1000.0, 1000.0, {"a": 1000.0, "b": 1000.0})
    assert (outcome.winner_rating, outcome.loser_rating) == (1012.0, 988.0)


def test_an_upset_moves_more_points_than_an_expected_win() -> None:
    upset = elo.settle("a", "b", 900.0, 1100.0, {})
    expected_win = elo.settle("a", "b", 1100.0, 900.0, {})
    assert upset.winner_rating - 900 > 12 > expected_win.winner_rating - 1100


def test_ratings_match_the_first_release_exactly() -> None:
    ratings = {"a": 1000.0, "b": 1000.0, "c": 1000.0}
    reference = dict(ratings)
    for winner, loser in [("a", "b"), ("a", "c"), ("b", "c"), ("c", "a"), ("a", "b")] * 40:
        outcome = elo.settle(winner, loser, ratings[winner], ratings[loser], ratings)
        ratings[winner], ratings[loser] = outcome.winner_rating, outcome.loser_rating
        reference[winner], reference[loser] = first_release(reference[winner], reference[loser])
    assert ratings == reference  # not approx: every bit the same
    assert sum(ratings.values()) == pytest.approx(3000)  # zero-sum


def test_rank_counts_the_memes_rated_higher() -> None:
    ratings = {"a": 1010.0, "b": 1000.0, "c": 1000.0, "d": 990.0}
    assert [elo.rank(meme, ratings) for meme in "abcd"] == [0, 1, 1, 3]


def test_the_winner_climbs_past_the_memes_it_overtakes() -> None:
    standings = {"top": 1010.0, "mid": 1005.0, "low": 1000.0, "other": 1000.0}
    outcome = elo.settle("low", "other", 1000.0, 1000.0, standings)
    assert outcome.rose == 2  # from third place (two memes ahead) to first


def test_a_win_never_counts_as_falling() -> None:
    standings = {"a": 1200.0, "b": 1000.0}
    assert elo.settle("a", "b", 1200.0, 1000.0, standings).rose == 0

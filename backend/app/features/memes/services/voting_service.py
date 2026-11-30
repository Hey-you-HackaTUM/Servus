"""Voting in the meme battle: people tap the funnier of two memes, an Elo score (elo.py) ranks them."""

from functools import partial

from app.features.challenges.services import challenge_service
from app.features.memes.repositories import meme_repository
from app.features.memes.services import elo, meme_service
from app.shared.errors import NotFound

# A browser's vote on a pair of memes counts once in this time.
VOTE_MEMORY_SECONDS = 3 * 24 * 3600


def vote(winner_id: str, loser_id: str, voter_id: str) -> bool:
    """Counts a vote. False: this device already voted on this pair."""
    challenge_service.ensure_active("memes")
    standings = _standings(winner_id, loser_id)
    if not meme_repository.remember_vote(voter_id, winner_id, loser_id, VOTE_MEMORY_SECONDS):
        return False
    duel = meme_repository.record_duel(
        winner_id, loser_id, partial(elo.settle, winner_id, loser_id, standings=standings)
    )
    if duel is None:  # deleted in the meantime
        raise NotFound("Meme not found")
    return True


def _standings(winner_id: str, loser_id: str) -> dict[str, float]:
    """The ratings of all approved memes. Both memes of the duel must be among them."""
    ratings = {meme.id: meme.rating for meme in meme_service.approved()}
    if winner_id == loser_id or winner_id not in ratings or loser_id not in ratings:
        raise NotFound("Meme not found")
    return ratings

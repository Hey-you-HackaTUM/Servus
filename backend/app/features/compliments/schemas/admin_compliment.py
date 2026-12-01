from app.features.compliments.schemas.compliment import Compliment
from app.shared.models import Status


class AdminCompliment(Compliment):
    status: Status

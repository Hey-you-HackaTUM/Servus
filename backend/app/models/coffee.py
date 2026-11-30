from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class CoffeeTally:
    total: int
    hours: list[int]  # cups per hour since the event started, oldest first, never empty

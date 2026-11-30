"""Coffee counter: one tap per cup; the quest desk can take a mistaken tap back."""

from fastapi import APIRouter, Depends

from app.features.coffee.models import CoffeeTally
from app.features.coffee.schemas import CoffeeStats
from app.features.coffee.services import coffee_service
from app.infrastructure.rate_limit import limit

public = APIRouter(tags=["challenges"])
admin = APIRouter(prefix="/admin", tags=["admin"])


@public.get("/coffee", response_model=CoffeeStats)
def get_coffee() -> CoffeeTally:
    return coffee_service.stats()


@public.post("/coffee", status_code=201, response_model=CoffeeStats, dependencies=[Depends(limit("coffee", 40))])
def count_coffee() -> CoffeeTally:
    return coffee_service.add()


@admin.delete("/coffee/latest", response_model=CoffeeStats)
def remove_latest_coffee() -> CoffeeTally:
    return coffee_service.remove_latest()

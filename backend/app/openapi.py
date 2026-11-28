"""Operation ids for the OpenAPI schema. Orval names the generated frontend functions after them."""

from fastapi.routing import APIRoute


def operation_id(route: APIRoute) -> str:
    return route.name

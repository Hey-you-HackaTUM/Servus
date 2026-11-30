"""One folder per feature, each with the same files:

    routes.py      HTTP: read the request, call the service, build the answer
    schemas.py     the shapes of the API (Pydantic)
    service.py     the rules and use cases
    repository.py  storage: the only code that knows the feature's Valkey keys
    models.py      typed records that the files above pass around

Calls go downwards only. A feature uses another feature through its service, never through its
repository. Technical building blocks that every feature shares are in app/infrastructure.
"""

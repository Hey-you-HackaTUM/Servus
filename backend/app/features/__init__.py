"""One folder per feature, each with the same sub-folders:

    routes/        HTTP: read the request, call the service, build the answer
    schemas/       the shapes of the API (Pydantic), one class per file
    services/      the rules and use cases
    repositories/  storage: the only code that knows the feature's Valkey keys
    models/        typed records that the code above passes around, one class per file

Calls go downwards only. A feature uses another feature through its services, never through its
repositories. Technical building blocks that every feature shares are in app/infrastructure.
"""

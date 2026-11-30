"""The folder rules of the backend, checked on its files and import statements (see docs/ARCHITECTURE.md)."""

import ast
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "app"
FEATURES = sorted(folder.name for folder in (APP / "features").iterdir() if (folder / "__init__.py").is_file())
LAYERS = ["models", "repositories", "routes", "schemas", "services"]


def modules(*parts: str) -> list[Path]:
    """All Python files below app/<parts>, without the __init__.py files."""
    return sorted(path for path in APP.joinpath(*parts).rglob("*.py") if path.name != "__init__.py")


def layer(path: Path) -> str:
    """The sub-folder of its feature a file is in: routes, schemas, services, repositories or models."""
    return path.relative_to(APP / "features").parts[1]


def classes(path: Path) -> list[str]:
    return [node.name for node in ast.parse(path.read_text()).body if isinstance(node, ast.ClassDef)]


def imported(path: Path) -> set[str]:
    """Everything a file imports from this app, as dotted names (app.features.memes.services.meme_service, ...)."""
    names: set[str] = set()
    for node in ast.walk(ast.parse(path.read_text())):
        if isinstance(node, ast.ImportFrom) and node.module and node.module.startswith("app"):
            names |= {f"{node.module}.{alias.name}" for alias in node.names}
    return names


def uses_fastapi(path: Path) -> bool:
    nodes = ast.walk(ast.parse(path.read_text()))
    return any(
        (isinstance(node, ast.ImportFrom) and (node.module or "").split(".")[0] in ("fastapi", "starlette"))
        or (isinstance(node, ast.Import) and any(a.name.split(".")[0] in ("fastapi", "starlette") for a in node.names))
        for node in nodes
    )


def snake(name: str) -> str:
    return re.sub(r"(?<!^)(?=[A-Z])", "_", name).lower()


# ---------- the shape of the folders ----------


def test_there_are_features() -> None:
    assert {"memes", "compliments", "coffee", "tags", "challenges", "moderation"} <= set(FEATURES)


def test_every_feature_has_the_same_sub_folders_and_nothing_else() -> None:
    for feature in FEATURES:
        found = sorted(entry.name for entry in (APP / "features" / feature).iterdir() if entry.name != "__pycache__")
        assert found == ["__init__.py", *LAYERS], f"{feature}: {found}"


def test_there_is_at_most_one_class_per_file() -> None:
    crowded = {str(path.relative_to(APP)): classes(path) for path in modules() if len(classes(path)) > 1}
    assert not crowded


def test_a_model_or_schema_file_is_named_after_its_class() -> None:
    for path in [*modules("features"), *modules("shared")]:
        named_after_class = path.parent.name in ("models", "schemas", "errors")
        for name in classes(path) if named_after_class else []:
            assert path.stem == snake(name), f"{path.relative_to(APP)} holds {name}"


def test_routes_and_repositories_say_what_they_are() -> None:
    for path in modules("features"):
        if layer(path) == "routes":
            assert path.stem.endswith("_routes"), path
        if layer(path) == "repositories":
            assert path.stem.endswith("_repository"), path


# ---------- who may use whom ----------


def test_a_feature_uses_another_feature_never_through_its_repositories() -> None:
    for path in modules("features"):
        own = path.relative_to(APP / "features").parts[0]
        foreign = {n for n in imported(path) if n.startswith("app.features.") and n.split(".")[2] != own}
        assert not {n for n in foreign if "repositories" in n.split(".")}, path


def test_only_repositories_talk_to_the_database() -> None:
    for path in modules("features"):
        if layer(path) != "repositories":
            assert not {n for n in imported(path) if n.startswith("app.infrastructure.database")}, path


def test_routes_do_not_reach_past_the_services() -> None:
    for path in modules("features"):
        if layer(path) == "routes":
            assert not {n for n in imported(path) if "repositories" in n.split(".")}, path


def test_only_routes_know_http() -> None:
    for path in modules("features"):
        if layer(path) != "routes":
            assert not uses_fastapi(path), path


def test_models_depend_on_nothing_but_models_of_their_feature_and_shared_vocabulary() -> None:
    for path in modules("features"):
        if layer(path) == "models":
            own_models = f"app.features.{path.relative_to(APP / 'features').parts[0]}.models."
            assert all(n.startswith(("app.shared.", own_models)) for n in imported(path)), path


def test_shared_and_infrastructure_do_not_depend_on_features() -> None:
    for path in modules("shared"):
        assert all(n.startswith("app.shared.") for n in imported(path)), path
    for path in modules("infrastructure"):
        assert not {n for n in imported(path) if n.startswith("app.features.")}, path

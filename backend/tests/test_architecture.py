"""The folder rules of the backend, checked on its import statements (see docs/ARCHITECTURE.md)."""

import ast
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "app"
FEATURES = sorted(folder.name for folder in (APP / "features").iterdir() if (folder / "__init__.py").is_file())
FEATURE_FILES = ["routes.py", "schemas.py", "service.py", "repository.py", "models.py"]


def imported(path: Path) -> set[str]:
    """Everything a file imports from this app, as dotted names (app.features.memes.service, ...)."""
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


def feature_files() -> list[Path]:
    return sorted((APP / "features").glob("*/*.py"))


def test_there_are_features() -> None:
    assert {"memes", "compliments", "coffee", "tags", "challenges", "moderation"} <= set(FEATURES)


def test_every_feature_has_the_same_files() -> None:
    for feature in FEATURES:
        missing = [name for name in FEATURE_FILES if not (APP / "features" / feature / name).is_file()]
        assert not missing, f"{feature} lacks {missing}"


def test_a_feature_uses_another_feature_never_through_its_repository() -> None:
    for path in feature_files():
        own = path.parent.name
        foreign = {n for n in imported(path) if n.startswith("app.features.") and n.split(".")[2] != own}
        assert not {n for n in foreign if "repository" in n.split(".")}, path


def test_only_repositories_talk_to_the_database() -> None:
    for path in feature_files():
        if path.name != "repository.py":
            assert not {n for n in imported(path) if n.startswith("app.infrastructure.db")}, path


def test_routes_do_not_reach_past_the_service() -> None:
    for path in feature_files():
        if path.name == "routes.py":
            assert not {n for n in imported(path) if "repository" in n.split(".")}, path


def test_only_routes_and_schemas_know_http() -> None:
    for path in feature_files():
        if path.name not in ("routes.py", "schemas.py"):
            assert not uses_fastapi(path), path


def test_models_depend_on_nothing_but_shared_vocabulary() -> None:
    for path in feature_files():
        if path.name == "models.py":
            assert all(n.startswith("app.shared.") for n in imported(path)), path


def test_shared_and_infrastructure_do_not_depend_on_features() -> None:
    for path in sorted((APP / "shared").glob("*.py")):
        assert all(n.startswith("app.shared.") for n in imported(path)), path
    for path in sorted((APP / "infrastructure").glob("*.py")):
        assert not {n for n in imported(path) if n.startswith("app.features.")}, path

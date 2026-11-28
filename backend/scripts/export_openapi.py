"""Writes backend/openapi.json, the input for the frontend client generator (Orval).

Run after changing routes or models:  npm run api:generate  (in frontend/)
"""

import json
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

from app.main import app  # noqa: E402

(BACKEND / "openapi.json").write_text(json.dumps(app.openapi(), indent=2, ensure_ascii=False) + "\n")
print("openapi.json written")

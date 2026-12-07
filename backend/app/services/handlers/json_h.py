"""Handler for JSON files."""

from __future__ import annotations

import json
from pathlib import Path

from app.core.errors import ValidationAppError
from app.services.handlers.base import HandledResult


class JsonHandler:
    """Parse and serve JSON payloads."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        try:
            parsed = json.loads(raw_bytes.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise ValidationAppError(f"Invalid JSON in {path.name}: {exc}") from exc
        return HandledResult(
            file_type="json",
            mime="application/json",
            encoding="utf-8",
            content=parsed,
        )

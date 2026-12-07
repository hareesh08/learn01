"""Base protocol and result types for file-type handlers."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any, Protocol


@dataclass(frozen=True)
class HandledResult:
    """Normalized output produced by a FileHandler."""

    file_type: str
    mime: str
    encoding: str
    content: Any
    is_binary: bool = False
    meta: dict[str, Any] | None = None


class FileHandler(Protocol):
    """Contract implemented by every extension handler."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        """Convert raw file bytes into a HandledResult."""
        ...

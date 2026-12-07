"""Application configuration loaded from environment variables.

Inputs: Environment variables (DATA_ROOT, CORS_ORIGINS, MAX_TEXT_BYTES, MAX_BINARY_BYTES).
Outputs: Immutable Settings instance via get_settings().
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

DEFAULT_ROOT = Path(__file__).resolve().parents[3] / "data"


@dataclass(frozen=True)
class Settings:
    """Runtime settings for the content engine."""

    data_root: Path
    max_text_bytes: int
    max_binary_bytes: int
    cache_max_size: int
    cors_origins: tuple[str, ...]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Build and cache application settings from environment variables."""
    raw_root = os.environ.get("DATA_ROOT", str(DEFAULT_ROOT))
    raw_origins = os.environ.get("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    origins = tuple(o.strip() for o in raw_origins.split(",") if o.strip())
    return Settings(
        data_root=Path(raw_root).resolve(),
        max_text_bytes=int(os.environ.get("MAX_TEXT_BYTES", str(1024 * 1024))),
        max_binary_bytes=int(os.environ.get("MAX_BINARY_BYTES", str(20 * 1024 * 1024))),
        cache_max_size=int(os.environ.get("CACHE_MAX_SIZE", "128")),
        cors_origins=origins,
    )

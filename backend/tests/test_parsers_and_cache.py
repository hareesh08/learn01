"""Unit tests for markdown/mermaid parsers, cache invalidation, and FsEngine."""

from __future__ import annotations

import time
from pathlib import Path

from app.core.config import Settings
from app.services.cache import MtimeLRUCache
from app.services.fs_engine import FsEngine
from app.services.markdown_parser import parse_markdown
from app.services.mermaid_parser import parse_mermaid


def test_parse_markdown_frontmatter_and_headings() -> None:
    raw = "---\ntitle: Two Pointers\nlevel: core\n---\n\n# Intro\nBody\n## Details\nMore"
    parsed = parse_markdown(raw)
    assert parsed["frontmatter"] == {"title": "Two Pointers", "level": "core"}
    assert parsed["headings"] == [
        {"level": 1, "title": "Intro"},
        {"level": 2, "title": "Details"},
    ]
    assert parsed["body"].startswith("# Intro")


def test_parse_mermaid_splits_blocks() -> None:
    raw = (
        "%% title: First\nflowchart LR\n  A --> B\n---\n"
        "%% title: Second\nsequenceDiagram\n  A->>B: hi\n"
    )
    parsed = parse_mermaid(raw)
    assert len(parsed["diagrams"]) == 2
    assert parsed["diagrams"][0]["title"] == "First"
    assert parsed["diagrams"][1]["title"] == "Second"


def test_mtime_lru_cache_eviction_and_invalidation() -> None:
    cache: MtimeLRUCache[str] = MtimeLRUCache(max_size=2)
    cache.set("a", 10, "v1")
    cache.set("b", 10, "v2")
    assert cache.get("a", 10) == "v1"
    cache.set("c", 10, "v3")
    # 'b' was least recently used after 'a' was read.
    assert cache.get("b", 10) is None
    # Changing mtime invalidates 'a'.
    assert cache.get("a", 11) is None


def test_fs_engine_file_cache_invalidation(tmp_path: Path) -> None:
    target = tmp_path / "note.md"
    target.write_text("# v1", encoding="utf-8")
    settings = Settings(
        data_root=tmp_path,
        max_text_bytes=1024 * 1024,
        max_binary_bytes=20 * 1024 * 1024,
        cache_max_size=16,
        cors_origins=("http://localhost:5173",),
    )
    engine = FsEngine(settings)
    first = engine.get_content("note.md")
    time.sleep(0.02)
    target.write_text("# v2", encoding="utf-8")
    second = engine.get_content("note.md")
    assert first.etag != second.etag

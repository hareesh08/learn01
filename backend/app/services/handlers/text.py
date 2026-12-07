"""Handlers for plain text, web assets, and Markdown files."""

from __future__ import annotations

from pathlib import Path

from app.services.handlers.base import HandledResult
from app.services.markdown_parser import parse_markdown

MIME_BY_EXT: dict[str, str] = {
    ".txt": "text/plain",
    ".md": "text/markdown",
    ".html": "text/html",
    ".css": "text/css",
    ".scss": "text/x-scss",
}


class TextHandler:
    """Serve UTF-8 text and parsed Markdown files."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        ext = path.suffix.lower()
        text = raw_bytes.decode("utf-8", errors="replace")
        if ext == ".md":
            return HandledResult(
                file_type="markdown",
                mime=MIME_BY_EXT[ext],
                encoding="utf-8",
                content=parse_markdown(text),
            )
        return HandledResult(
            file_type="text",
            mime=MIME_BY_EXT.get(ext, "text/plain"),
            encoding="utf-8",
            content=text,
        )

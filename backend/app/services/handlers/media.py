"""Handlers for Mermaid (.mmd), SVG, raster images, and binary files."""

from __future__ import annotations

import base64
from pathlib import Path

from app.services.handlers.base import HandledResult
from app.services.mermaid_parser import parse_mermaid

IMAGE_MIME: dict[str, str] = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}

BINARY_MIME: dict[str, str] = {
    ".bin": "application/octet-stream",
    ".dat": "application/octet-stream",
    ".zip": "application/zip",
}


class MermaidHandler:
    """Parse .mmd files into structured Mermaid diagram lists."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        text = raw_bytes.decode("utf-8", errors="replace")
        return HandledResult(
            file_type="mermaid",
            mime="text/vnd.mermaid",
            encoding="utf-8",
            content=parse_mermaid(text),
        )


class SvgHandler:
    """Serve SVG markup as UTF-8 text."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        return HandledResult(
            file_type="svg",
            mime="image/svg+xml",
            encoding="utf-8",
            content=raw_bytes.decode("utf-8", errors="replace"),
        )


class ImageHandler:
    """Serve raster images as base64-encoded payloads."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        ext = path.suffix.lower()
        return HandledResult(
            file_type="image",
            mime=IMAGE_MIME.get(ext, "application/octet-stream"),
            encoding="base64",
            content=base64.b64encode(raw_bytes).decode("ascii"),
            is_binary=True,
        )


class BinaryHandler:
    """Never decode or execute binaries; return metadata and download URL only."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        ext = path.suffix.lower()
        return HandledResult(
            file_type="binary",
            mime=BINARY_MIME.get(ext, "application/octet-stream"),
            encoding="binary",
            content=None,
            is_binary=True,
            meta={"filename": path.name},
        )

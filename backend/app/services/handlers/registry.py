"""Extension-to-handler registry enforcing the backend extension allowlist.

Inputs: File extension string (e.g. '.py').
Outputs: Registered FileHandler instance, or UnsupportedTypeError if disallowed.
"""

from __future__ import annotations

from app.core.errors import UnsupportedTypeError
from app.services.handlers.base import FileHandler
from app.services.handlers.code import CodeHandler
from app.services.handlers.json_h import JsonHandler
from app.services.handlers.media import BinaryHandler, ImageHandler, MermaidHandler, SvgHandler
from app.services.handlers.text import TextHandler

_TEXT = TextHandler()
_CODE = CodeHandler()
_JSON = JsonHandler()
_MERMAID = MermaidHandler()
_SVG = SvgHandler()
_IMAGE = ImageHandler()
_BINARY = BinaryHandler()

HANDLER_REGISTRY: dict[str, FileHandler] = {
    ".txt": _TEXT,
    ".md": _TEXT,
    ".html": _TEXT,
    ".css": _TEXT,
    ".scss": _TEXT,
    ".py": _CODE,
    ".java": _CODE,
    ".cpp": _CODE,
    ".js": _CODE,
    ".ts": _CODE,
    ".sql": _CODE,
    ".json": _JSON,
    ".mmd": _MERMAID,
    ".svg": _SVG,
    ".png": _IMAGE,
    ".jpg": _IMAGE,
    ".jpeg": _IMAGE,
    ".webp": _IMAGE,
    ".bin": _BINARY,
    ".dat": _BINARY,
    ".zip": _BINARY,
}


def get_handler(extension: str) -> FileHandler:
    """Return the FileHandler for a given extension or raise UnsupportedTypeError."""
    ext = extension.lower()
    handler = HANDLER_REGISTRY.get(ext)
    if handler is None:
        raise UnsupportedTypeError(f"Unsupported file extension: '{ext or '<none>'}'")
    return handler

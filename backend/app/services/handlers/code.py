"""Handler for source code files (.py, .java, .cpp, .js, .ts, .sql)."""

from __future__ import annotations

from pathlib import Path

from app.services.handlers.base import HandledResult

CODE_MIME: dict[str, str] = {
    ".py": "text/x-python",
    ".java": "text/x-java",
    ".cpp": "text/x-c++src",
    ".js": "application/javascript",
    ".ts": "application/typescript",
    ".sql": "application/sql",
}


class CodeHandler:
    """Serve source code as UTF-8 text with language metadata."""

    def handle(self, path: Path, raw_bytes: bytes, api_path: str) -> HandledResult:
        ext = path.suffix.lower()
        text = raw_bytes.decode("utf-8", errors="replace")
        return HandledResult(
            file_type="code",
            mime=CODE_MIME.get(ext, "text/plain"),
            encoding="utf-8",
            content=text,
            meta={"language": ext.lstrip(".")},
        )

"""Path-traversal protection for all filesystem access under DATA_ROOT.

Inputs: data_root (Path) and user-supplied relative path string.
Outputs: Resolved Path guaranteed to reside inside data_root.
"""

from __future__ import annotations

from pathlib import Path, PurePosixPath
from urllib.parse import unquote

from app.core.errors import PathForbiddenError


def safe_resolve(data_root: Path, requested_path: str) -> Path:
    """Resolve a user-supplied path strictly within data_root.

    Rejects null bytes, URL-encoded traversal sequences, Windows drive prefixes,
    absolute paths, '..' segments, and symlinks that resolve outside data_root.
    """
    if "\x00" in requested_path:
        raise PathForbiddenError("Null byte in path is forbidden.")

    # Decode twice to catch double-encoded traversal attempts like %252e%252e.
    decoded = unquote(unquote(requested_path)).replace("\\", "/").strip()
    if decoded in ("", "."):
        return data_root.resolve()

    if decoded.startswith("/") or (len(decoded) >= 2 and decoded[1] == ":"):
        raise PathForbiddenError("Absolute paths are forbidden.")

    posix = PurePosixPath(decoded)
    if ".." in posix.parts:
        raise PathForbiddenError("Parent directory traversal is forbidden.")

    root_resolved = data_root.resolve()
    candidate = (root_resolved / posix).resolve()

    # Check containment after resolving symlinks so symlink escapes fail here.
    if not candidate.is_relative_to(root_resolved):
        raise PathForbiddenError("Resolved path escapes DATA_ROOT.")

    return candidate

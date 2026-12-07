"""Build a ContentBundle from a folder containing meta.json.

Inputs: data_root, folder Path, api_path, and parsed meta.json dict.
Outputs: ContentBundle with categorized markdown, mermaid, code, traces, and facts.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

from app.core.config import Settings
from app.core.errors import NotFoundError, TooLargeError, ValidationAppError
from app.core.security import safe_resolve
from app.models.content import BundleFiles, ContentBundle
from app.services.handlers.registry import get_handler


def _read_checked_file(data_root: Path, candidate: Path, settings: Settings) -> tuple[bytes, int]:
    """Verify containment, existence, and size cap before reading bytes."""
    resolved = candidate.resolve()
    if not resolved.is_relative_to(data_root.resolve()):
        raise ValidationAppError("Referenced file escapes DATA_ROOT.")
    if not resolved.is_file():
        raise NotFoundError(f"Referenced file not found: {candidate.name}")
    size = resolved.stat().st_size
    if size > settings.max_text_bytes:
        raise TooLargeError(f"Referenced file '{candidate.name}' exceeds text size cap.")
    return resolved.read_bytes(), resolved.stat().st_mtime_ns


def _resolve_relative_to_folder(data_root: Path, folder: Path, rel_ref: str) -> Path:
    """Resolve a relative reference from meta.json via safe_resolve."""
    combined = (folder / rel_ref).resolve()
    if not combined.is_relative_to(data_root.resolve()):
        raise ValidationAppError(f"Reference '{rel_ref}' escapes DATA_ROOT.")
    rel_to_root = combined.relative_to(data_root.resolve()).as_posix()
    return safe_resolve(data_root, rel_to_root)


def build_bundle(
    data_root: Path,
    folder: Path,
    api_path: str,
    meta: dict[str, Any],
    settings: Settings,
) -> tuple[ContentBundle, int]:
    """Assemble all referenced docs, facts, code files, and traces into a ContentBundle."""
    files = BundleFiles()
    max_mtime = (folder / "meta.json").stat().st_mtime_ns

    def ingest_doc(key: str, rel_ref: str, target_bucket: str | None = None) -> None:
        nonlocal max_mtime
        target = _resolve_relative_to_folder(data_root, folder, rel_ref)
        raw, mtime = _read_checked_file(data_root, target, settings)
        max_mtime = max(max_mtime, mtime)
        handled = get_handler(target.suffix).handle(target, raw, rel_ref)
        if target_bucket == "facts":
            files.facts[key] = handled.content
        elif handled.file_type == "mermaid":
            files.mermaid[key] = handled.content
        else:
            files.markdown[key] = handled.content

    for key, rel_ref in meta.get("docs", {}).items():
        if isinstance(rel_ref, str):
            ingest_doc(key, rel_ref)

    for key, rel_ref in meta.get("facts", {}).items():
        if isinstance(rel_ref, str):
            ingest_doc(key, rel_ref, target_bucket="facts")

    for approach in meta.get("approaches", []):
        for lang, rel_ref in approach.get("files", {}).items():
            if not isinstance(rel_ref, str):
                continue
            target = _resolve_relative_to_folder(data_root, folder, rel_ref)
            raw, mtime = _read_checked_file(data_root, target, settings)
            max_mtime = max(max_mtime, mtime)
            handled = get_handler(target.suffix).handle(target, raw, rel_ref)
            files.code[f"{approach['id']}:{lang}"] = str(handled.content)

        trace_ref = approach.get("trace")
        if isinstance(trace_ref, str):
            target = _resolve_relative_to_folder(data_root, folder, trace_ref)
            raw, mtime = _read_checked_file(data_root, target, settings)
            max_mtime = max(max_mtime, mtime)
            handled = get_handler(target.suffix).handle(target, raw, trace_ref)
            files.traces[approach["id"]] = handled.content

    etag_seed = f"{api_path}:{max_mtime}:{json.dumps(meta, sort_keys=True)}"
    etag = hashlib.sha256(etag_seed.encode("utf-8")).hexdigest()[:16]
    bundle = ContentBundle(
        kind=str(meta.get("kind", "unknown")),
        path=api_path,
        meta=meta,
        files=files,
        etag=etag,
    )
    return bundle, max_mtime

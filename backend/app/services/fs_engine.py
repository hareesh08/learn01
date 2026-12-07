"""Generic filesystem content engine: path resolution, caching, tree, and bundles.

Inputs: Relative content paths under DATA_ROOT.
Outputs: TreeNode lists, ContentBundle objects, or FilePayload objects.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

from app.core.config import Settings
from app.core.errors import NotFoundError, TooLargeError, ValidationAppError
from app.core.security import safe_resolve
from app.models.content import ContentBundle, FilePayload, TreeNode
from app.services.bundle_builder import build_bundle
from app.services.cache import MtimeLRUCache
from app.services.handlers.registry import get_handler


class FsEngine:
    """Generic file-system engine serving arbitrary content trees under DATA_ROOT."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._bundle_cache: MtimeLRUCache[ContentBundle] = MtimeLRUCache(settings.cache_max_size)
        self._file_cache: MtimeLRUCache[FilePayload] = MtimeLRUCache(settings.cache_max_size)

    def _read_meta(self, meta_path: Path) -> dict[str, Any]:
        try:
            data = json.loads(meta_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise ValidationAppError(f"Invalid meta.json: {exc}") from exc
        if not isinstance(data, dict):
            raise ValidationAppError("meta.json must be a JSON object.")
        return data

    def list_tree(self, rel_path: str = "") -> list[TreeNode]:
        """Return child directories/items for sidebar navigation."""
        target = safe_resolve(self._settings.data_root, rel_path)
        if not target.exists() or not target.is_dir():
            raise NotFoundError(f"Directory not found: '{rel_path or '.'}'")

        nodes: list[TreeNode] = []
        root_resolved = self._settings.data_root.resolve()
        for child in sorted(target.iterdir(), key=lambda p: p.name):
            if child.name.startswith(".") or not child.is_dir():
                continue
            meta_file = child / "meta.json"
            kind = "folder"
            title = child.name.replace("_", " ").title()
            order = 999
            if meta_file.is_file():
                meta = self._read_meta(meta_file)
                kind = str(meta.get("kind", "folder"))
                title = str(meta.get("title", title))
                order = int(meta.get("order", 999))

            children_count = sum(
                1 for item in child.iterdir() if item.is_dir() and not item.name.startswith(".")
            )
            rel_child = child.relative_to(root_resolved).as_posix()
            nodes.append(
                TreeNode(
                    name=child.name,
                    path=rel_child,
                    kind=kind,
                    title=title,
                    children_count=children_count,
                    order=order,
                )
            )
        nodes.sort(key=lambda n: (n.order, n.name))
        return nodes

    def get_content(self, rel_path: str) -> ContentBundle | FilePayload:
        """Return a ContentBundle for a folder with meta.json, or FilePayload for a file."""
        target = safe_resolve(self._settings.data_root, rel_path)
        if not target.exists():
            raise NotFoundError(f"Content not found: '{rel_path}'")

        if target.is_dir():
            meta_file = target / "meta.json"
            if not meta_file.is_file():
                raise NotFoundError(f"Folder '{rel_path}' has no meta.json.")
            meta_mtime = meta_file.stat().st_mtime_ns
            cache_key = f"bundle:{target}"
            cached = self._bundle_cache.get(cache_key, meta_mtime)
            if cached is not None:
                return cached
            meta = self._read_meta(meta_file)
            bundle, _ = build_bundle(
                self._settings.data_root, target, rel_path.strip("/"), meta, self._settings
            )
            self._bundle_cache.set(cache_key, meta_mtime, bundle)
            return bundle

        stat = target.stat()
        cache_key = f"file:{target}"
        cached_file = self._file_cache.get(cache_key, stat.st_mtime_ns)
        if cached_file is not None:
            return cached_file

        handler = get_handler(target.suffix)
        binary_exts = {".png", ".jpg", ".jpeg", ".webp", ".bin", ".dat", ".zip"}
        is_binary_ext = target.suffix.lower() in binary_exts
        cap = self._settings.max_binary_bytes if is_binary_ext else self._settings.max_text_bytes
        if stat.st_size > cap:
            raise TooLargeError(f"File '{target.name}' exceeds size limit ({cap} bytes).")

        raw_bytes = target.read_bytes()
        handled = handler.handle(target, raw_bytes, rel_path)
        seed = f"{target}:{stat.st_mtime_ns}:{stat.st_size}".encode()
        etag = hashlib.sha256(seed).hexdigest()[:16]
        clean_path = rel_path.lstrip("/")
        download_url = f"/api/content/{clean_path}?download=1" if handled.is_binary else None
        payload = FilePayload(
            type=handled.file_type,
            mime=handled.mime,
            encoding=handled.encoding,
            content=handled.content,
            download_url=download_url,
            size=stat.st_size,
            etag=etag,
            meta=handled.meta or {},
        )
        self._file_cache.set(cache_key, stat.st_mtime_ns, payload)
        return payload

    def get_download_path(self, rel_path: str) -> Path:
        """Resolve and validate a file path for raw binary download."""
        target = safe_resolve(self._settings.data_root, rel_path)
        if not target.exists() or not target.is_file():
            raise NotFoundError(f"File not found: '{rel_path}'")
        get_handler(target.suffix)
        return target

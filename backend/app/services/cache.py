"""In-memory LRU cache keyed by (resolved_path, mtime_ns).

Inputs: Cache key (path string) and current mtime_ns.
Outputs: Cached object on hit, or None on miss/stale mtime.
"""

from __future__ import annotations

from collections import OrderedDict
from typing import Generic, TypeVar

T = TypeVar("T")


class MtimeLRUCache(Generic[T]):
    """Bounded LRU cache that automatically invalidates entries when mtime changes."""

    def __init__(self, max_size: int = 128) -> None:
        self._max_size = max(1, max_size)
        self._store: OrderedDict[str, tuple[int, T]] = OrderedDict()

    def get(self, key: str, mtime_ns: int) -> T | None:
        """Return cached value if present and mtime_ns matches; otherwise None."""
        entry = self._store.get(key)
        if entry is None:
            return None
        cached_mtime, value = entry
        if cached_mtime != mtime_ns:
            # Drop stale entry immediately so disk edits are reflected on next read.
            del self._store[key]
            return None
        self._store.move_to_end(key)
        return value

    def set(self, key: str, mtime_ns: int, value: T) -> None:
        """Store or refresh value for (key, mtime_ns), evicting oldest if full."""
        if key in self._store:
            self._store.move_to_end(key)
        self._store[key] = (mtime_ns, value)
        while len(self._store) > self._max_size:
            self._store.popitem(last=False)

    def clear(self) -> None:
        """Evict all cached entries."""
        self._store.clear()

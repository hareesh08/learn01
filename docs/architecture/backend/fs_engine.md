# Module: FsEngine
**Location:** `backend/app/services/fs_engine.py`
**Type:** Backend Service

## 1. What is this module?
Generic filesystem content engine that serves sidebar navigation trees, folder `ContentBundle` payloads, single `FilePayload` objects, and binary download paths under `DATA_ROOT` without any hardcoded topic or problem names.

## 2. How is it coded? (Architecture & Logic)
- Resolves every requested relative path via `safe_resolve()`.
- Uses two `MtimeLRUCache` instances (`_bundle_cache`, `_file_cache`) keyed by `(path, mtime_ns)`.
- For directories with `meta.json`, delegates to `build_bundle()`; for files, checks size caps (`max_text_bytes` / `max_binary_bytes`), looks up the extension in `get_handler()`, and computes a SHA-256 ETag.

## 3. Where is it used?
Injected via FastAPI `Depends(get_engine)` in `backend/app/api/tree.py` and `backend/app/api/content.py`.

## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):** `app.core.config`, `app.core.errors`, `app.core.security`, `app.models.content`, `app.services.bundle_builder`, `app.services.cache`, `app.services.handlers.registry`
- **Downstream (Imported by):** `backend/app/api/tree.py`, `backend/app/api/content.py`

## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `backend/app/models/content.py` (Reason: if `TreeNode`, `FilePayload`, or `ContentBundle` fields change)
  - `backend/app/api/content.py` (Reason: if response headers or download behavior changes)

## 6. Example Usage
```python
engine = FsEngine(get_settings())
bundle = engine.get_content("dsa/patterns/two_pointer/problems/container_most_water")
```

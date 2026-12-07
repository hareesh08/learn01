# Module: Security (safe_resolve)
**Location:** `backend/app/core/security.py`
**Type:** Backend Core Security

## 1. What is this module?
Central path-traversal guard that resolves every user-supplied content path strictly inside `DATA_ROOT`.

## 2. How is it coded? (Architecture & Logic)
- Rejects null bytes (`\x00`), double-decodes URL-encoded characters (`unquote(unquote(...))`), normalizes backslashes, and blocks absolute/drive paths (`/` or `C:`).
- Rejects `..` path segments using `PurePosixPath`.
- Resolves symlinks with `Path.resolve()` and asserts `candidate.is_relative_to(root_resolved)`; raises `PathForbiddenError` on any violation.

## 3. Where is it used?
Called by `FsEngine` and `bundle_builder` before any filesystem read.

## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):** `app.core.errors`
- **Downstream (Imported by):** `backend/app/services/fs_engine.py`, `backend/app/services/bundle_builder.py`

## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `backend/tests/test_security_and_api.py` (Reason: update mandatory traversal test matrix)

## 6. Example Usage
```python
resolved = safe_resolve(settings.data_root, "dsa/patterns/two_pointer")
```

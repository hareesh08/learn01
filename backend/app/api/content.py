"""Generic content router serving bundles and single files."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response
from fastapi.responses import FileResponse

from app.core.config import Settings, get_settings
from app.models.content import ContentBundle, FilePayload
from app.services.fs_engine import FsEngine

router = APIRouter(tags=["content"])

_shared_engine: FsEngine | None = None


def get_engine(settings: Annotated[Settings, Depends(get_settings)]) -> FsEngine:
    """Return a singleton FsEngine so the LRU cache persists across requests."""
    global _shared_engine
    if _shared_engine is None:
        _shared_engine = FsEngine(settings)
    return _shared_engine


@router.get("/content/{path:path}", response_model=ContentBundle | FilePayload)
def read_content(
    path: str,
    response: Response,
    engine: Annotated[FsEngine, Depends(get_engine)],
    download: bool = Query(default=False),
) -> ContentBundle | FilePayload | FileResponse:
    """Serve a folder ContentBundle (if meta.json exists) or a single FilePayload."""
    if download:
        target = engine.get_download_path(path)
        return FileResponse(path=target, filename=target.name)

    result = engine.get_content(path)
    response.headers["ETag"] = f'"{result.etag}"'
    response.headers["Cache-Control"] = "public, max-age=60"
    return result

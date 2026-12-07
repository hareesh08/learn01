"""Navigation tree router."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.models.content import TreeNode
from app.services.fs_engine import FsEngine

router = APIRouter(tags=["tree"])


def get_engine(settings: Annotated[Settings, Depends(get_settings)]) -> FsEngine:
    """Provide an FsEngine instance bound to current settings."""
    return FsEngine(settings)


@router.get("/tree", response_model=list[TreeNode])
@router.get("/tree/{path:path}", response_model=list[TreeNode])
def read_tree(engine: Annotated[FsEngine, Depends(get_engine)], path: str = "") -> list[TreeNode]:
    """Return sidebar navigation nodes under the requested relative path."""
    return engine.list_tree(path)

"""Pydantic models for tree navigation, file payloads, and content bundles."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Liveness check response."""

    status: str


class TreeNode(BaseModel):
    """Single folder or content node in the sidebar navigation tree."""

    name: str
    path: str
    kind: str
    title: str
    children_count: int = 0
    order: int = 999


class FilePayload(BaseModel):
    """Payload returned for a single file request."""

    type: str
    mime: str
    encoding: str
    content: Any = None
    download_url: str | None = None
    size: int
    etag: str
    meta: dict[str, Any] = Field(default_factory=dict)


class BundleFiles(BaseModel):
    """Categorized files included in a folder ContentBundle."""

    markdown: dict[str, Any] = Field(default_factory=dict)
    mermaid: dict[str, Any] = Field(default_factory=dict)
    code: dict[str, str] = Field(default_factory=dict)
    traces: dict[str, Any] = Field(default_factory=dict)
    facts: dict[str, Any] = Field(default_factory=dict)


class ContentBundle(BaseModel):
    """Aggregated bundle for a folder containing meta.json."""

    kind: str
    path: str
    meta: dict[str, Any]
    files: BundleFiles
    etag: str

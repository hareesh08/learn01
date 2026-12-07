"""Health check router."""

from __future__ import annotations

from fastapi import APIRouter

from app.models.content import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    """Return service liveness status."""
    return HealthResponse(status="ok")

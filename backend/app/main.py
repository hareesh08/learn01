"""FastAPI application factory, CORS configuration, and exception mapping.

Inputs: Environment settings via get_settings().
Outputs: Configured FastAPI app instance.
"""

from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import content, health, tree
from app.core.config import get_settings
from app.core.errors import AppError
from app.models.errors import ErrorDetail, ErrorResponse


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()
    app = FastAPI(title="Learn01 Content Engine", version="0.1.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.cors_origins),
        allow_credentials=False,
        allow_methods=["GET"],
        allow_headers=["*"],
    )

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        body = ErrorResponse(error=ErrorDetail(code=exc.code, message=exc.message))
        return JSONResponse(status_code=exc.status_code, content=body.model_dump())

    app.include_router(health.router, prefix="/api")
    app.include_router(tree.router, prefix="/api")
    app.include_router(content.router, prefix="/api")
    return app


app = create_app()

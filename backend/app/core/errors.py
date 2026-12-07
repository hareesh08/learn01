"""Typed domain exceptions mapped to consistent HTTP error responses.

Inputs: Error message strings from services/security checks.
Outputs: AppError subclasses carrying HTTP status codes and machine-readable error codes.
"""

from __future__ import annotations


class AppError(Exception):
    """Base application error rendered as { error: { code, message } }."""

    status_code: int = 400
    code: str = "VALIDATION"

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class PathForbiddenError(AppError):
    """Raised when a requested path escapes DATA_ROOT or contains forbidden tokens."""

    status_code = 400
    code = "PATH_FORBIDDEN"


class NotFoundError(AppError):
    """Raised when a requested file or content folder does not exist."""

    status_code = 404
    code = "NOT_FOUND"


class TooLargeError(AppError):
    """Raised when a file exceeds configured size limits."""

    status_code = 413
    code = "TOO_LARGE"


class UnsupportedTypeError(AppError):
    """Raised when a file extension is not in the handler allowlist."""

    status_code = 415
    code = "UNSUPPORTED"


class ValidationAppError(AppError):
    """Raised when content metadata or structure fails validation."""

    status_code = 422
    code = "VALIDATION"

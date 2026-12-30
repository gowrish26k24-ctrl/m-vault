from collections.abc import Mapping
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.logging import logger


def error_response(
    request: Request,
    *,
    status_code: int,
    code: str,
    message: str,
    headers: Mapping[str, str] | None = None,
) -> JSONResponse:
    request_id = getattr(request.state, "request_id", "unknown")
    return JSONResponse(
        status_code=status_code,
        headers=dict(headers) if headers else None,
        content={
            "error": {
                "code": code,
                "message": message,
                "request_id": request_id,
            }
        },
    )


def _safe_http_error(detail: Any) -> str:
    if isinstance(detail, str):
        return detail
    if isinstance(detail, Mapping):
        message = detail.get("message")
        if isinstance(message, str):
            return message
    return "The request could not be completed."


def install_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        errors = exc.errors()
        fields = {
            ".".join(
                str(part)
                for part in error.get("loc", ())
                if part not in {"body", ""}
            )
            for error in errors
        }
        fields.discard("")
        sorted_fields = sorted(fields)
        suffix = f" Invalid fields: {', '.join(sorted_fields)}." if sorted_fields else ""
        return error_response(
            request,
            status_code=422,
            code="validation_error",
            message=f"Request validation failed.{suffix}",
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_error_handler(
        request: Request,
        exc: StarletteHTTPException,
    ) -> JSONResponse:
        code = {
            401: "unauthorized",
            403: "forbidden",
            404: "not_found",
            405: "method_not_allowed",
        }.get(exc.status_code, "http_error")
        return error_response(
            request,
            status_code=exc.status_code,
            code=code,
            message=_safe_http_error(exc.detail),
            headers=exc.headers,
        )

    @app.exception_handler(IntegrityError)
    async def integrity_error_handler(request: Request, exc: IntegrityError) -> JSONResponse:
        logger.info(
            "Database constraint rejected request",
            extra={"request_id": getattr(request.state, "request_id", "unknown")},
        )
        return error_response(
            request,
            status_code=409,
            code="conflict",
            message="The request conflicts with existing data.",
        )

    @app.exception_handler(SQLAlchemyError)
    async def database_error_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "unknown")
        logger.error(
            "Database operation failed",
            extra={"request_id": request_id, "error_type": type(exc).__name__},
        )
        return error_response(
            request,
            status_code=503,
            code="database_unavailable",
            message="The database operation could not be completed.",
        )

    @app.exception_handler(Exception)
    async def unexpected_error_handler(request: Request, exc: Exception) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "unknown")
        logger.error(
            "Unhandled request error",
            extra={"request_id": request_id, "error_type": type(exc).__name__},
        )
        return error_response(
            request,
            status_code=500,
            code="internal_error",
            message="An unexpected server error occurred.",
        )

"""
M4HDeepGuard - Centralized error handling.
Every API error is returned in the consistent shape:
{ "error": { "code": str, "message": str, "details": Any } }
"""
from flask import jsonify
from werkzeug.exceptions import HTTPException


class AppError(Exception):
    """Base application error carrying an HTTP status and machine-readable code."""

    status_code = 400
    code = "APP_ERROR"

    def __init__(self, message, status_code=None, code=None, details=None):
        super().__init__(message)
        self.message = message
        self.details = details
        if status_code is not None:
            self.status_code = status_code
        if code is not None:
            self.code = code

    def to_dict(self):
        return {"error": {"code": self.code, "message": self.message, "details": self.details}}


class ValidationError(AppError):
    status_code = 422
    code = "VALIDATION_ERROR"


class AuthenticationError(AppError):
    status_code = 401
    code = "AUTHENTICATION_ERROR"


class AuthorizationError(AppError):
    status_code = 403
    code = "AUTHORIZATION_ERROR"


class NotFoundError(AppError):
    status_code = 404
    code = "NOT_FOUND"


class ConflictError(AppError):
    status_code = 409
    code = "CONFLICT"


class RateLimitError(AppError):
    status_code = 429
    code = "RATE_LIMITED"


def register_error_handlers(app):
    @app.errorhandler(AppError)
    def handle_app_error(err):
        app.logger.warning("app_error", extra={"extra_fields": {"code": err.code, "message": err.message}})
        return jsonify(err.to_dict()), err.status_code

    @app.errorhandler(HTTPException)
    def handle_http_exception(err):
        return jsonify({
            "error": {
                "code": err.name.upper().replace(" ", "_"),
                "message": err.description,
                "details": None,
            }
        }), err.code

    @app.errorhandler(Exception)
    def handle_unexpected_error(err):
        app.logger.error("unhandled_exception", exc_info=err)
        return jsonify({
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred.",
                "details": None,
            }
        }), 500

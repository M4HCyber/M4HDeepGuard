"""
M4HDeepGuard - Auth API (/api/v1/auth).
Thin controllers: parse/validate request -> call AuthService -> serialize response.
"""
from flask import request, current_app
from flask_restx import Namespace, Resource, fields as api_fields
from flask_jwt_extended import jwt_required, get_jwt_identity, set_refresh_cookies, unset_jwt_cookies
from marshmallow import ValidationError as MarshmallowValidationError

from core.extensions import limiter
from core.errors import ValidationError
from services.auth_service import AuthService
from schemas.auth_schemas import (
    RegisterSchema, LoginSchema, ForgotPasswordSchema,
    ResetPasswordSchema, VerifyEmailSchema, ResendVerificationSchema,
)
from utils.request_context import get_client_ip, get_user_agent

ns = Namespace("auth", description="Authentication & account access")
auth_service = AuthService()

register_model = ns.model("RegisterRequest", {
    "email": api_fields.String(required=True),
    "password": api_fields.String(required=True),
    "fullName": api_fields.String(required=True),
})
login_model = ns.model("LoginRequest", {
    "email": api_fields.String(required=True),
    "password": api_fields.String(required=True),
    "rememberMe": api_fields.Boolean(),
})
forgot_password_model = ns.model("ForgotPasswordRequest", {"email": api_fields.String(required=True)})
reset_password_model = ns.model("ResetPasswordRequest", {
    "token": api_fields.String(required=True),
    "password": api_fields.String(required=True),
})
verify_email_model = ns.model("VerifyEmailRequest", {"token": api_fields.String(required=True)})
resend_model = ns.model("ResendVerificationRequest", {"email": api_fields.String(required=True)})


def _load(schema, payload):
    try:
        return schema.load(payload or {})
    except MarshmallowValidationError as err:
        raise ValidationError("Invalid request payload.", details=err.messages)


@ns.route("/register")
class RegisterResource(Resource):
    @ns.expect(register_model, validate=False)
    @limiter.limit("1000 per hour")
    def post(self):
        data = _load(RegisterSchema(), request.get_json())
        user = auth_service.register(
            data["email"], data["password"], data["fullName"], current_app.config["FRONTEND_URL"]
        )
        return {"message": "Account created. Please check your email to verify your account.",
                "user": user.to_public_dict()}, 201


@ns.route("/login")
class LoginResource(Resource):
    @ns.expect(login_model, validate=False)
    @limiter.limit("10 per minute")
    def post(self):
        data = _load(LoginSchema(), request.get_json())
        user, tokens = auth_service.login(data["email"], data["password"])

        response_body = {"user": user.to_public_dict(), "accessToken": tokens["accessToken"]}
        resp = current_app.make_response(response_body)
        if data.get("rememberMe"):
            set_refresh_cookies(resp, tokens["refreshToken"])
        return resp


@ns.route("/refresh")
class RefreshResource(Resource):
    @jwt_required(refresh=True)
    def post(self):
        user_id = get_jwt_identity()
        access_token = auth_service.refresh(user_id)
        return {"accessToken": access_token}


@ns.route("/logout")
class LogoutResource(Resource):
    @jwt_required()
    def post(self):
        auth_service.logout()
        resp = current_app.make_response({"message": "Logged out successfully."})
        unset_jwt_cookies(resp)
        return resp


@ns.route("/verify-email")
class VerifyEmailResource(Resource):
    @ns.expect(verify_email_model, validate=False)
    def post(self):
        data = _load(VerifyEmailSchema(), request.get_json())
        user = auth_service.verify_email(data["token"])
        return {"message": "Email verified successfully.", "user": user.to_public_dict()}


@ns.route("/resend-verification")
class ResendVerificationResource(Resource):
    @ns.expect(resend_model, validate=False)
    @limiter.limit("5 per hour")
    def post(self):
        data = _load(ResendVerificationSchema(), request.get_json())
        auth_service.resend_verification(data["email"], current_app.config["FRONTEND_URL"])
        return {"message": "If an account exists for this email, a verification link has been sent."}


@ns.route("/forgot-password")
class ForgotPasswordResource(Resource):
    @ns.expect(forgot_password_model, validate=False)
    @limiter.limit("5 per hour")
    def post(self):
        data = _load(ForgotPasswordSchema(), request.get_json())
        auth_service.request_password_reset(data["email"], current_app.config["FRONTEND_URL"])
        return {"message": "If an account exists for this email, a password reset link has been sent."}


@ns.route("/reset-password")
class ResetPasswordResource(Resource):
    @ns.expect(reset_password_model, validate=False)
    @limiter.limit("10 per hour")
    def post(self):
        data = _load(ResetPasswordSchema(), request.get_json())
        auth_service.reset_password(data["token"], data["password"])
        return {"message": "Password has been reset successfully. You can now log in."}


@ns.route("/me")
class CurrentUserResource(Resource):
    @jwt_required()
    def get(self):
        from repositories.user_repository import UserRepository
        user = UserRepository().get_by_id(get_jwt_identity())
        return {"user": user.to_public_dict()}

"""
M4HDeepGuard - Authentication service.
Contains all auth business logic, decoupled from Flask request objects
so it can be unit tested directly.
"""
import re
from datetime import datetime, timezone

from flask_jwt_extended import create_access_token, create_refresh_token, get_jwt

from core.errors import ValidationError, AuthenticationError, ConflictError
from core.extensions import get_redis
from repositories.user_repository import UserRepository
from repositories.system_repository import AuditLogRepository, ModelVersionRepository
from models.user import UserRole
from models.system import UserSettings
from services.mail_service import send_verification_email, send_password_reset_email
from utils.security import (
    generate_signed_token,
    verify_signed_token,
    EMAIL_VERIFICATION_SALT,
    PASSWORD_RESET_SALT,
    EMAIL_VERIFICATION_MAX_AGE,
    PASSWORD_RESET_MAX_AGE,
)
from core.extensions import db

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PASSWORD_MIN_LENGTH = 8


class AuthService:
    def __init__(self):
        self.users = UserRepository()
        self.audit = AuditLogRepository()

    # ---------- Validation ----------

    def _validate_registration_input(self, email, password, full_name):
        errors = {}
        if not email or not EMAIL_RE.match(email):
            errors["email"] = "A valid email address is required."
        if not full_name or len(full_name.strip()) < 2:
            errors["fullName"] = "Full name must be at least 2 characters."
        if not password or len(password) < PASSWORD_MIN_LENGTH:
            errors["password"] = f"Password must be at least {PASSWORD_MIN_LENGTH} characters."
        elif not (re.search(r"[A-Z]", password) and re.search(r"[0-9]", password)):
            errors["password"] = "Password must include an uppercase letter and a number."
        if errors:
            raise ValidationError("Registration validation failed.", details=errors)

    # ---------- Registration ----------

    def register(self, email, password, full_name, frontend_url):
        email = email.strip().lower()
        self._validate_registration_input(email, password, full_name)

        if self.users.email_exists(email):
            raise ConflictError("An account with this email already exists.")

        user = self.users.model(email=email, full_name=full_name.strip(), role=UserRole.USER)
        user.set_password(password)
        db.session.add(user)
        db.session.flush()  # get user.id before commit

        settings = UserSettings(user_id=user.id)
        db.session.add(settings)
        db.session.commit()

        self._send_verification_email(user, frontend_url)
        self.audit.log(user.id, "auth.register")
        return user

    def _send_verification_email(self, user, frontend_url):
        token = generate_signed_token({"user_id": str(user.id)}, salt=EMAIL_VERIFICATION_SALT)
        verification_url = f"{frontend_url}/verify-email?token={token}"
        send_verification_email(user.email, user.full_name, verification_url)

    def verify_email(self, token):
        payload, error = verify_signed_token(token, EMAIL_VERIFICATION_SALT, EMAIL_VERIFICATION_MAX_AGE)
        if error:
            raise ValidationError(
                "Verification link is invalid or has expired." if error == "expired"
                else "Verification link is invalid.",
                code="TOKEN_" + error.upper(),
            )
        user = self.users.get_by_id(payload["user_id"])
        if not user:
            raise ValidationError("Verification link is invalid.")
        user.is_email_verified = True
        self.users.save(user)
        self.audit.log(user.id, "auth.email_verified")
        return user

    def resend_verification(self, email, frontend_url):
        user = self.users.get_by_email(email)
        # Do not reveal whether the account exists.
        if user and not user.is_email_verified:
            self._send_verification_email(user, frontend_url)
        return True

    # ---------- Login ----------

    def login(self, email, password):
        user = self.users.get_by_email(email.strip().lower())
        if not user or not user.check_password(password):
            self.audit.log(None, "auth.login_failed", metadata={"email": email})
            raise AuthenticationError("Invalid email or password.")

        if not user.is_active:
            raise AuthenticationError("This account has been deactivated.")

        user.last_login_at = datetime.now(timezone.utc)
        self.users.save(user)

        tokens = self._issue_tokens(user)
        self.audit.log(user.id, "auth.login")
        return user, tokens

    def _issue_tokens(self, user):
        claims = {"role": user.role.value}
        access_token = create_access_token(identity=str(user.id), additional_claims=claims)
        refresh_token = create_refresh_token(identity=str(user.id), additional_claims=claims)
        return {"accessToken": access_token, "refreshToken": refresh_token}

    def refresh(self, user_id):
        user = self.users.get_by_id(user_id)
        if not user or not user.is_active:
            raise AuthenticationError("Account no longer active.")
        claims = {"role": user.role.value}
        access_token = create_access_token(identity=str(user.id), additional_claims=claims)
        return access_token

    def logout(self):
        """Revoke the current JWT by adding its jti to the Redis blocklist."""
        jwt_payload = get_jwt()
        jti = jwt_payload["jti"]
        exp = jwt_payload["exp"]
        ttl = max(exp - int(datetime.now(timezone.utc).timestamp()), 0)
        get_redis().setex(f"blocklist:{jti}", ttl, "revoked")

    # ---------- Password reset ----------

    def request_password_reset(self, email, frontend_url):
        user = self.users.get_by_email(email.strip().lower())
        if user:
            token = generate_signed_token({"user_id": str(user.id)}, salt=PASSWORD_RESET_SALT)
            reset_url = f"{frontend_url}/reset-password?token={token}"
            send_password_reset_email(user.email, user.full_name, reset_url)
            self.audit.log(user.id, "auth.password_reset_requested")
        # Always return success to avoid account enumeration.
        return True

    def reset_password(self, token, new_password):
        if not new_password or len(new_password) < PASSWORD_MIN_LENGTH:
            raise ValidationError(
                "Password does not meet requirements.",
                details={"password": f"Must be at least {PASSWORD_MIN_LENGTH} characters."},
            )
        payload, error = verify_signed_token(token, PASSWORD_RESET_SALT, PASSWORD_RESET_MAX_AGE)
        if error:
            raise ValidationError(
                "Reset link is invalid or has expired." if error == "expired" else "Reset link is invalid.",
                code="TOKEN_" + error.upper(),
            )
        user = self.users.get_by_id(payload["user_id"])
        if not user:
            raise ValidationError("Reset link is invalid.")
        user.set_password(new_password)
        self.users.save(user)
        self.audit.log(user.id, "auth.password_reset_completed")
        return user

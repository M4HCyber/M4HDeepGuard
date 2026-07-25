"""
M4HDeepGuard - Security utilities: signed, time-limited tokens for
email verification and password reset (not JWT auth tokens).
"""
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from flask import current_app


def _serializer():
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"])


def generate_signed_token(payload, salt):
    return _serializer().dumps(payload, salt=salt)


def verify_signed_token(token, salt, max_age_seconds):
    try:
        return _serializer().loads(token, salt=salt, max_age=max_age_seconds), None
    except SignatureExpired:
        return None, "expired"
    except BadSignature:
        return None, "invalid"


EMAIL_VERIFICATION_SALT = "email-verification"
PASSWORD_RESET_SALT = "password-reset"

EMAIL_VERIFICATION_MAX_AGE = 60 * 60 * 24  # 24 hours
PASSWORD_RESET_MAX_AGE = 60 * 30  # 30 minutes

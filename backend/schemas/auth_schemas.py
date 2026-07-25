from marshmallow import Schema, fields, validate


class RegisterSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=8))
    fullName = fields.Str(required=True, data_key="fullName", validate=validate.Length(min=2, max=150))
    confirmPassword = fields.Str(load_only=True, required=False)


class LoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True)
    rememberMe = fields.Bool(load_default=False)


class ForgotPasswordSchema(Schema):
    email = fields.Email(required=True)


class ResetPasswordSchema(Schema):
    token = fields.Str(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=8))


class VerifyEmailSchema(Schema):
    token = fields.Str(required=True)


class ResendVerificationSchema(Schema):
    email = fields.Email(required=True)

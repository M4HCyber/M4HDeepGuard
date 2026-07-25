from marshmallow import Schema, fields, validate


class UpdateProfileSchema(Schema):
    fullName = fields.Str(data_key="fullName", validate=validate.Length(min=2, max=150))
    avatarUrl = fields.Str(data_key="avatarUrl", allow_none=True)


class ChangePasswordSchema(Schema):
    currentPassword = fields.Str(required=True, data_key="currentPassword")
    newPassword = fields.Str(required=True, data_key="newPassword", validate=validate.Length(min=8))


class UpdateSettingsSchema(Schema):
    theme = fields.Str(validate=validate.OneOf(["light", "dark", "system"]))
    emailNotifications = fields.Bool(data_key="emailNotifications")

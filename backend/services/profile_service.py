from core.errors import ValidationError, AuthenticationError
from repositories.user_repository import UserRepository
from repositories.system_repository import AuditLogRepository
from models.system import UserSettings
from core.extensions import db


class ProfileService:
    def __init__(self):
        self.users = UserRepository()
        self.audit = AuditLogRepository()

    def get_profile(self, user_id):
        user = self.users.get_by_id(user_id)
        if not user:
            raise ValidationError("User not found.")
        return user

    def update_profile(self, user_id, full_name=None, avatar_url=None):
        user = self.get_profile(user_id)
        if full_name:
            user.full_name = full_name.strip()
        if avatar_url is not None:
            user.avatar_url = avatar_url
        self.users.save(user)
        self.audit.log(user.id, "profile.updated")
        return user

    def change_password(self, user_id, current_password, new_password):
        user = self.get_profile(user_id)
        if not user.check_password(current_password):
            raise AuthenticationError("Current password is incorrect.")
        if len(new_password) < 8:
            raise ValidationError("New password must be at least 8 characters.")
        user.set_password(new_password)
        self.users.save(user)
        self.audit.log(user.id, "profile.password_changed")
        return user

    def update_settings(self, user_id, theme=None, email_notifications=None):
        user = self.get_profile(user_id)
        settings = user.settings
        if settings is None:
            settings = UserSettings(user_id=user.id)
            db.session.add(settings)
        if theme is not None:
            settings.theme = theme
        if email_notifications is not None:
            settings.email_notifications = email_notifications
        db.session.commit()
        return settings

    def get_activity(self, user_id, limit=50):
        return AuditLogRepository().list_paginated(page=1, per_page=limit, user_id=user_id)

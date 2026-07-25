"""
M4HDeepGuard - Profile API (/api/v1/profile).
"""
from flask import request
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError as MarshmallowValidationError

from core.errors import ValidationError
from services.profile_service import ProfileService
from repositories.system_repository import NotificationRepository
from schemas.profile_schemas import UpdateProfileSchema, ChangePasswordSchema, UpdateSettingsSchema

ns = Namespace("profile", description="User profile, security, and settings")
profile_service = ProfileService()
notification_repo = NotificationRepository()


def _load(schema, payload):
    try:
        return schema.load(payload or {}, partial=True)
    except MarshmallowValidationError as err:
        raise ValidationError("Invalid request payload.", details=err.messages)


@ns.route("")
class ProfileResource(Resource):
    @jwt_required()
    def get(self):
        user = profile_service.get_profile(get_jwt_identity())
        return {"user": user.to_public_dict(), "settings": user.settings.to_dict() if user.settings else None}

    @jwt_required()
    def patch(self):
        data = _load(UpdateProfileSchema(), request.get_json())
        user = profile_service.update_profile(
            get_jwt_identity(), full_name=data.get("fullName"), avatar_url=data.get("avatarUrl")
        )
        return {"user": user.to_public_dict()}


@ns.route("/change-password")
class ChangePasswordResource(Resource):
    @jwt_required()
    def post(self):
        data = _load(ChangePasswordSchema(), request.get_json())
        profile_service.change_password(get_jwt_identity(), data["currentPassword"], data["newPassword"])
        return {"message": "Password changed successfully."}


@ns.route("/settings")
class SettingsResource(Resource):
    @jwt_required()
    def patch(self):
        data = _load(UpdateSettingsSchema(), request.get_json())
        settings = profile_service.update_settings(
            get_jwt_identity(), theme=data.get("theme"), email_notifications=data.get("emailNotifications")
        )
        return {"settings": settings.to_dict()}


@ns.route("/activity")
class ActivityResource(Resource):
    @jwt_required()
    def get(self):
        pagination = profile_service.get_activity(get_jwt_identity())
        return {"items": [log.to_dict() for log in pagination.items]}


@ns.route("/notifications")
class NotificationsResource(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        unread_only = request.args.get("unreadOnly", "false").lower() == "true"
        notifications = notification_repo.list_for_user(user_id, unread_only=unread_only)
        return {"notifications": [n.to_dict() for n in notifications]}


@ns.route("/notifications/mark-all-read")
class MarkAllReadResource(Resource):
    @jwt_required()
    def post(self):
        notification_repo.mark_all_read(get_jwt_identity())
        return {"message": "All notifications marked as read."}

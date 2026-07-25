from repositories.base_repository import BaseRepository
from models.system import AuditLog, Notification, ModelVersion


class AuditLogRepository(BaseRepository):
    model = AuditLog

    def log(self, user_id, action, ip_address=None, user_agent=None, metadata=None):
        return self.create(
            user_id=user_id,
            action=action,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata_json=metadata or {},
        )

    def list_paginated(self, page=1, per_page=50, action=None, user_id=None):
        query = AuditLog.query
        if action:
            query = query.filter(AuditLog.action == action)
        if user_id:
            query = query.filter(AuditLog.user_id == user_id)
        return query.order_by(AuditLog.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)


class NotificationRepository(BaseRepository):
    model = Notification

    def list_for_user(self, user_id, unread_only=False, limit=50):
        query = Notification.query.filter(Notification.user_id == user_id)
        if unread_only:
            query = query.filter(Notification.is_read.is_(False))
        return query.order_by(Notification.created_at.desc()).limit(limit).all()

    def mark_all_read(self, user_id):
        Notification.query.filter(
            Notification.user_id == user_id, Notification.is_read.is_(False)
        ).update({"is_read": True})
        self.commit()


class ModelVersionRepository(BaseRepository):
    model = ModelVersion

    def get_active(self, model_type):
        return ModelVersion.query.filter(
            ModelVersion.model_type == model_type, ModelVersion.is_active.is_(True)
        ).first()

    def list_by_type(self, model_type):
        return (
            ModelVersion.query.filter(ModelVersion.model_type == model_type)
            .order_by(ModelVersion.created_at.desc())
            .all()
        )

    def activate(self, version):
        ModelVersion.query.filter(
            ModelVersion.model_type == version.model_type, ModelVersion.id != version.id
        ).update({"is_active": False})
        version.is_active = True
        self.save(version)

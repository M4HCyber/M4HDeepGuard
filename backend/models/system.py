import uuid
from datetime import datetime, timezone
from enum import Enum as PyEnum

from sqlalchemy import Enum as SAEnum, JSON
from sqlalchemy.dialects.postgresql import UUID

from core.extensions import db


class ModelType(PyEnum):
    VIDEO_EFFICIENTNET_B4 = "video_efficientnet_b4"
    AUDIO_CNN_LSTM = "audio_cnn_lstm"


class ModelVersion(db.Model):
    __tablename__ = "model_versions"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    model_type = db.Column(SAEnum(ModelType), nullable=False)
    version_label = db.Column(db.String(50), nullable=False)  # e.g. "v1.0.0"
    weights_path = db.Column(db.String(500), nullable=False)
    is_active = db.Column(db.Boolean, default=False, nullable=False)
    is_placeholder = db.Column(db.Boolean, default=True, nullable=False)
    accuracy = db.Column(db.Float, nullable=True)
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    jobs = db.relationship("AnalysisJob", backref="model_version", lazy="dynamic")

    def to_dict(self):
        return {
            "id": str(self.id),
            "modelType": self.model_type.value,
            "versionLabel": self.version_label,
            "isActive": self.is_active,
            "isPlaceholder": self.is_placeholder,
            "accuracy": self.accuracy,
            "notes": self.notes,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class AuditLog(db.Model):
    __tablename__ = "audit_logs"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = db.Column(UUID(as_uuid=True), db.ForeignKey("users.id"), nullable=True, index=True)
    action = db.Column(db.String(100), nullable=False, index=True)  # e.g. "auth.login", "admin.user.delete"
    ip_address = db.Column(db.String(64), nullable=True)
    user_agent = db.Column(db.String(500), nullable=True)
    metadata_json = db.Column(JSON, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)

    def to_dict(self):
        return {
            "id": str(self.id),
            "userId": str(self.user_id) if self.user_id else None,
            "action": self.action,
            "ipAddress": self.ip_address,
            "metadata": self.metadata_json,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = db.Column(UUID(as_uuid=True), db.ForeignKey("users.id"), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False, nullable=False)
    link = db.Column(db.String(500), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": str(self.id),
            "title": self.title,
            "message": self.message,
            "isRead": self.is_read,
            "link": self.link,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class UserSettings(db.Model):
    __tablename__ = "user_settings"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = db.Column(UUID(as_uuid=True), db.ForeignKey("users.id"), unique=True, nullable=False)
    theme = db.Column(db.String(20), default="system", nullable=False)  # light | dark | system
    email_notifications = db.Column(db.Boolean, default=True, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self):
        return {
            "theme": self.theme,
            "emailNotifications": self.email_notifications,
        }

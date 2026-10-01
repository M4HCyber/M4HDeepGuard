import uuid
from datetime import datetime, timezone
from enum import Enum as PyEnum

from sqlalchemy import Enum as SAEnum, JSON
from sqlalchemy.dialects.postgresql import UUID

from core.extensions import db


class MediaType(PyEnum):
    VIDEO = "video"
    AUDIO = "audio"


class JobStatus(PyEnum):
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class Verdict(PyEnum):
    AUTHENTIC = "authentic"
    DEEPFAKE = "deepfake"


class AnalysisJob(db.Model):
    __tablename__ = "analysis_jobs"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = db.Column(UUID(as_uuid=True), db.ForeignKey("users.id"), nullable=False, index=True)
    model_version_id = db.Column(UUID(as_uuid=True), db.ForeignKey("model_versions.id"), nullable=True)

    media_type = db.Column(SAEnum(MediaType), nullable=False)
    original_filename = db.Column(db.String(500), nullable=False)
    stored_filename = db.Column(db.String(500), nullable=False)
    file_size_bytes = db.Column(db.BigInteger, nullable=False)

    status = db.Column(SAEnum(JobStatus), default=JobStatus.QUEUED, nullable=False, index=True)
    error_message = db.Column(db.Text, nullable=True)

    is_pinned = db.Column(db.Boolean, default=False, nullable=False)
    is_favorite = db.Column(db.Boolean, default=False, nullable=False)

    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    started_at = db.Column(db.DateTime(timezone=True), nullable=True)
    completed_at = db.Column(db.DateTime(timezone=True), nullable=True)

    result = db.relationship("DetectionResult", backref="job", uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": str(self.id),
            "mediaType": self.media_type.value,
            "originalFilename": self.original_filename,
            "fileSizeBytes": self.file_size_bytes,
            "status": self.status.value,
            "errorMessage": self.error_message,
            "isPinned": self.is_pinned,
            "isFavorite": self.is_favorite,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "completedAt": self.completed_at.isoformat() if self.completed_at else None,
            "result": self.result.to_dict() if self.result else None,
        }


class DetectionResult(db.Model):
    __tablename__ = "detection_results"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = db.Column(UUID(as_uuid=True), db.ForeignKey("analysis_jobs.id"), nullable=False, unique=True)

    verdict = db.Column(SAEnum(Verdict), nullable=False)
    probability = db.Column(db.Float, nullable=False)  # probability of being deepfake, 0-1
    confidence_score = db.Column(db.Float, nullable=False)  # model's confidence in its own verdict, 0-1
    risk_score = db.Column(db.Float, nullable=False)  # composite 0-100 risk score shown to user
    inference_time_ms = db.Column(db.Float, nullable=False)

    explanation = db.Column(db.Text, nullable=False)
    recommendations = db.Column(JSON, nullable=True)  # list[str]

    gradcam_image_path = db.Column(db.String(500), nullable=True)  # video only
    mfcc_image_path = db.Column(db.String(500), nullable=True)  # audio only
    raw_model_output = db.Column(JSON, nullable=True)

    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": str(self.id),
            "verdict": self.verdict.value,
            "probability": self.probability,
            "confidenceScore": self.confidence_score,
            "riskScore": self.risk_score,
            "inferenceTimeMs": self.inference_time_ms,
            "explanation": self.explanation,
            "recommendations": self.recommendations or [],
            "rawModelOutput": self.raw_model_output or {},
            "gradcamImagePath": self.gradcam_image_path,
            "mfccImagePath": self.mfcc_image_path,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }

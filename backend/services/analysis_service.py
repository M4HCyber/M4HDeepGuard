"""
M4HDeepGuard - Analysis service.
Handles upload validation/storage, job creation, and dispatching detection
work to Celery. The actual ML inference call itself lives in tasks/analysis_tasks.py
so it can run inside a Celery worker process.
"""
from flask import current_app

from core.errors import NotFoundError, ValidationError
from repositories.analysis_repository import AnalysisJobRepository, DetectionResultRepository
from repositories.system_repository import ModelVersionRepository
from utils.file_validation import validate_and_store_upload
from models.analysis import MediaType, JobStatus


class AnalysisService:
    def __init__(self):
        self.jobs = AnalysisJobRepository()
        self.results = DetectionResultRepository()
        self.model_versions = ModelVersionRepository()

    def create_job_from_upload(self, user_id, file_storage):
        media_type, original_filename, stored_filename, absolute_path, size_bytes = validate_and_store_upload(
            file_storage
        )

        media_type_enum = MediaType(media_type)
        active_version = self.model_versions.get_active(
            _model_type_for_media(media_type_enum)
        )

        job = self.jobs.create(
            user_id=user_id,
            media_type=media_type_enum,
            original_filename=original_filename,
            stored_filename=stored_filename,
            file_size_bytes=size_bytes,
            model_version_id=active_version.id if active_version else None,
            status=JobStatus.QUEUED,
        )

        from tasks.analysis_tasks import run_detection_job
        run_detection_job.delay(str(job.id))

        return job

    def get_job_for_user(self, job_id, user_id):
        job = self.jobs.get_for_user(job_id, user_id)
        if not job:
            raise NotFoundError("Analysis job not found.")
        return job

    def list_jobs_for_user(self, user_id, **filters):
        return self.jobs.list_for_user(user_id, **filters)

    def recent_jobs_for_user(self, user_id, limit=5):
        return self.jobs.recent_for_user(user_id, limit=limit)

    def dashboard_stats_for_user(self, user_id):
        counts = self.jobs.count_by_status_for_user(user_id)
        total = sum(counts.values())
        return {
            "totalAnalyses": total,
            "queued": counts.get("queued", 0),
            "processing": counts.get("processing", 0),
            "completed": counts.get("completed", 0),
            "failed": counts.get("failed", 0),
        }

    def toggle_pin(self, job_id, user_id):
        job = self.get_job_for_user(job_id, user_id)
        job.is_pinned = not job.is_pinned
        self.jobs.save(job)
        return job

    def toggle_favorite(self, job_id, user_id):
        job = self.get_job_for_user(job_id, user_id)
        job.is_favorite = not job.is_favorite
        self.jobs.save(job)
        return job

    def delete_job(self, job_id, user_id):
        job = self.get_job_for_user(job_id, user_id)
        self.jobs.delete(job)


def _model_type_for_media(media_type_enum):
    from models.system import ModelType
    return ModelType.VIDEO_EFFICIENTNET_B4 if media_type_enum == MediaType.VIDEO else ModelType.AUDIO_CNN_LSTM

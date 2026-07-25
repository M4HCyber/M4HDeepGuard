from sqlalchemy import or_

from repositories.base_repository import BaseRepository
from models.analysis import AnalysisJob, DetectionResult, JobStatus
from core.extensions import db


class AnalysisJobRepository(BaseRepository):
    model = AnalysisJob

    def get_for_user(self, job_id, user_id):
        return AnalysisJob.query.filter(
            AnalysisJob.id == self._coerce_id(job_id), AnalysisJob.user_id == self._coerce_id(user_id)
        ).first()

    def list_for_user(self, user_id, page=1, per_page=20, search=None, status=None,
                       media_type=None, sort_by="created_at", sort_dir="desc"):
        query = AnalysisJob.query.filter(AnalysisJob.user_id == self._coerce_id(user_id))

        if search:
            query = query.filter(AnalysisJob.original_filename.ilike(f"%{search}%"))
        if status:
            query = query.filter(AnalysisJob.status == status)
        if media_type:
            query = query.filter(AnalysisJob.media_type == media_type)

        sort_column = getattr(AnalysisJob, sort_by, AnalysisJob.created_at)
        query = query.order_by(sort_column.desc() if sort_dir == "desc" else sort_column.asc())

        return query.paginate(page=page, per_page=per_page, error_out=False)

    def recent_for_user(self, user_id, limit=5):
        return (
            AnalysisJob.query.filter(AnalysisJob.user_id == self._coerce_id(user_id))
            .order_by(AnalysisJob.created_at.desc())
            .limit(limit)
            .all()
        )

    def count_by_status_for_user(self, user_id):
        rows = (
            db.session.query(AnalysisJob.status, db.func.count(AnalysisJob.id))
            .filter(AnalysisJob.user_id == self._coerce_id(user_id))
            .group_by(AnalysisJob.status)
            .all()
        )
        return {status.value: count for status, count in rows}

    def mark_processing(self, job):
        from datetime import datetime, timezone
        job.status = JobStatus.PROCESSING
        job.started_at = datetime.now(timezone.utc)
        self.save(job)

    def mark_completed(self, job):
        from datetime import datetime, timezone
        job.status = JobStatus.COMPLETED
        job.completed_at = datetime.now(timezone.utc)
        self.save(job)

    def mark_failed(self, job, error_message):
        from datetime import datetime, timezone
        job.status = JobStatus.FAILED
        job.error_message = error_message
        job.completed_at = datetime.now(timezone.utc)
        self.save(job)


class DetectionResultRepository(BaseRepository):
    model = DetectionResult

    def get_by_job_id(self, job_id):
        return DetectionResult.query.filter(DetectionResult.job_id == job_id).first()

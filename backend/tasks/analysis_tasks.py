"""
M4HDeepGuard - Celery task: runs deepfake detection inference for a queued
AnalysisJob. Executes inside a worker process with the Flask app context
(see celery_app.py ContextTask), so it can use services/repositories/db directly.
"""
import os
from celery_app import celery
from flask import current_app

from repositories.analysis_repository import AnalysisJobRepository, DetectionResultRepository
from repositories.system_repository import ModelVersionRepository, NotificationRepository
from models.analysis import MediaType, Verdict


_detector_cache = {}


def _get_detector(media_type, weights_folder, placeholder_mode):
    cache_key = (media_type.value, weights_folder, placeholder_mode)
    detector = _detector_cache.get(cache_key)
    if detector is not None:
        return detector

    if media_type == MediaType.VIDEO:
        from ml.video.detector import VideoDetector
        detector = VideoDetector(
            ModelVersionRepository(), weights_folder, placeholder_mode
        )
    else:
        from ml.audio.detector import AudioDetector
        detector = AudioDetector(
            ModelVersionRepository(), weights_folder, placeholder_mode
        )

    _detector_cache[cache_key] = detector
    return detector


@celery.task(bind=True, name="tasks.run_detection_job", max_retries=2, default_retry_delay=10)
def run_detection_job(self, job_id):
    job_repo = AnalysisJobRepository()
    result_repo = DetectionResultRepository()
    notif_repo = NotificationRepository()

    job = job_repo.get_by_id(job_id)
    if job is None:
        current_app.logger.error("job_not_found", extra={"extra_fields": {"job_id": job_id}})
        return

    job_repo.mark_processing(job)

    try:
        absolute_path = os.path.join(current_app.config["UPLOAD_FOLDER"], job.stored_filename)
        reports_folder = current_app.config["REPORTS_FOLDER"]
        placeholder_mode = current_app.config["ML_PLACEHOLDER_MODE"]

        detector = _get_detector(
            job.media_type,
            current_app.config["MODEL_WEIGHTS_FOLDER"],
            placeholder_mode,
        )

        output = detector.predict(absolute_path, reports_folder)

        result_repo.create(
            job_id=job.id,
            verdict=Verdict(output.verdict),
            probability=output.probability,
            confidence_score=output.confidence_score,
            risk_score=output.risk_score,
            inference_time_ms=output.inference_time_ms,
            explanation=output.explanation,
            recommendations=output.recommendations,
            gradcam_image_path=output.gradcam_image_path,
            mfcc_image_path=output.mfcc_image_path,
            raw_model_output=output.raw_model_output,
        )

        job_repo.mark_completed(job)

        notif_repo.create(
            user_id=job.user_id,
            title="Analysis complete",
            message=f"'{job.original_filename}' finished processing: {output.verdict.upper()}.",
            link=f"/analysis/{job.id}",
        )

    except Exception as exc:  # noqa: BLE001
        current_app.logger.error(
            "detection_job_failed",
            exc_info=exc,
            extra={"extra_fields": {"job_id": job_id}},
        )
        job_repo.mark_failed(job, str(exc))
        notif_repo.create(
            user_id=job.user_id,
            title="Analysis failed",
            message=f"'{job.original_filename}' could not be processed. Please try again.",
            link=f"/analysis/{job.id}",
        )
        raise self.retry(exc=exc)

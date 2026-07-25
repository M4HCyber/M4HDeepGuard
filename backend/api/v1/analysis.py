"""
M4HDeepGuard - Analysis API (/api/v1/analysis).
Handles media upload, job creation, job status polling, and dashboard stats.
"""
from flask import request
from flask_restx import Namespace, Resource, reqparse
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.datastructures import FileStorage

from core.errors import ValidationError
from core.extensions import limiter
from services.analysis_service import AnalysisService

ns = Namespace("analysis", description="Media upload & deepfake detection jobs")
analysis_service = AnalysisService()

upload_parser = reqparse.RequestParser()
upload_parser.add_argument("file", type=FileStorage, location="files", required=True)


@ns.route("/upload")
class UploadResource(Resource):
    @ns.expect(upload_parser)
    @jwt_required()
    @limiter.limit("30 per hour")
    def post(self):
        args = upload_parser.parse_args()
        file_storage = args["file"]
        if not file_storage:
            raise ValidationError("No file provided.")

        user_id = get_jwt_identity()
        job = analysis_service.create_job_from_upload(user_id, file_storage)
        return {"message": "File uploaded. Analysis in progress.", "job": job.to_dict()}, 202


@ns.route("/jobs/<string:job_id>")
class JobStatusResource(Resource):
    @jwt_required()
    def get(self, job_id):
        user_id = get_jwt_identity()
        job = analysis_service.get_job_for_user(job_id, user_id)
        return {"job": job.to_dict()}


@ns.route("/jobs/<string:job_id>/pin")
class JobPinResource(Resource):
    @jwt_required()
    def post(self, job_id):
        user_id = get_jwt_identity()
        job = analysis_service.toggle_pin(job_id, user_id)
        return {"job": job.to_dict()}


@ns.route("/jobs/<string:job_id>/favorite")
class JobFavoriteResource(Resource):
    @jwt_required()
    def post(self, job_id):
        user_id = get_jwt_identity()
        job = analysis_service.toggle_favorite(job_id, user_id)
        return {"job": job.to_dict()}


@ns.route("/dashboard-stats")
class DashboardStatsResource(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        stats = analysis_service.dashboard_stats_for_user(user_id)
        recent = analysis_service.recent_jobs_for_user(user_id, limit=5)
        return {"stats": stats, "recentAnalyses": [job.to_dict() for job in recent]}

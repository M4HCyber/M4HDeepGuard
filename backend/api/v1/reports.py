"""
M4HDeepGuard - Reports API (/api/v1/reports).
"""
import os
from flask import current_app, send_file
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required, get_jwt_identity

from core.errors import NotFoundError, ValidationError
from services.analysis_service import AnalysisService
from services.report_service import generate_analysis_pdf
from models.analysis import JobStatus

ns = Namespace("reports", description="PDF report generation & download")
analysis_service = AnalysisService()


@ns.route("/<string:job_id>/pdf")
class ReportPdfResource(Resource):
    @jwt_required()
    def post(self, job_id):
        user_id = get_jwt_identity()
        job = analysis_service.get_job_for_user(job_id, user_id)

        if job.status != JobStatus.COMPLETED or not job.result:
            raise ValidationError("Report can only be generated for completed analyses.")

        output_path, filename = generate_analysis_pdf(
            job, job.result, current_app.config["REPORTS_FOLDER"]
        )
        return send_file(
            output_path,
            as_attachment=True,
            download_name=filename,
            mimetype="application/pdf",
        )

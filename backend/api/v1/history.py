"""
M4HDeepGuard - History API (/api/v1/history).
"""
import csv
import io

from flask import request, Response
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError as MarshmallowValidationError

from core.errors import ValidationError
from services.analysis_service import AnalysisService
from schemas.analysis_schemas import AnalysisListQuerySchema
from utils.pagination import paginated_response

ns = Namespace("history", description="Analysis history: search, filter, export")
analysis_service = AnalysisService()


def _parse_query():
    try:
        return AnalysisListQuerySchema().load(request.args)
    except MarshmallowValidationError as err:
        raise ValidationError("Invalid query parameters.", details=err.messages)


@ns.route("")
class HistoryListResource(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        q = _parse_query()
        pagination = analysis_service.list_jobs_for_user(
            user_id,
            page=q["page"],
            per_page=q["perPage"],
            search=q["search"],
            status=q["status"],
            media_type=q["mediaType"],
            sort_by=q["sortBy"],
            sort_dir=q["sortDir"],
        )
        return paginated_response(pagination, lambda job: job.to_dict())


@ns.route("/<string:job_id>")
class HistoryItemResource(Resource):
    @jwt_required()
    def delete(self, job_id):
        user_id = get_jwt_identity()
        analysis_service.delete_job(job_id, user_id)
        return {"message": "Analysis deleted."}


@ns.route("/export/csv")
class HistoryExportCsvResource(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        pagination = analysis_service.list_jobs_for_user(user_id, page=1, per_page=1000)

        buffer = io.StringIO()
        writer = csv.writer(buffer)
        writer.writerow([
            "Filename", "Media Type", "Status", "Verdict", "Probability",
            "Confidence", "Risk Score", "Created At",
        ])
        for job in pagination.items:
            result = job.result
            writer.writerow([
                job.original_filename,
                job.media_type.value,
                job.status.value,
                result.verdict.value if result else "",
                result.probability if result else "",
                result.confidence_score if result else "",
                result.risk_score if result else "",
                job.created_at.isoformat() if job.created_at else "",
            ])

        return Response(
            buffer.getvalue(),
            mimetype="text/csv",
            headers={"Content-Disposition": "attachment; filename=m4hdeepguard_history.csv"},
        )

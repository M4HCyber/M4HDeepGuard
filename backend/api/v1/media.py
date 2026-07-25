"""
M4HDeepGuard - Media API (/api/v1/media).
Serves report visualization images (Grad-CAM overlays, MFCC plots).
Protected by JWT so only authenticated users can fetch them.
"""
import os
from flask import current_app, send_from_directory, abort
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

ns = Namespace("media", description="Serves detection visualization images")


@ns.route("/reports/<string:filename>")
class ReportImageResource(Resource):
    @jwt_required()
    def get(self, filename):
        # Defense in depth: reject path traversal attempts even though
        # filenames are always server-generated UUIDs.
        if "/" in filename or ".." in filename:
            abort(400)
        reports_folder = current_app.config["REPORTS_FOLDER"]
        if not os.path.exists(os.path.join(reports_folder, filename)):
            abort(404)
        return send_from_directory(reports_folder, filename)

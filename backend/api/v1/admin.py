"""
M4HDeepGuard - Admin API (/api/v1/admin). All endpoints require the 'admin' role.
"""
from flask import request
from flask_jwt_extended import get_jwt_identity
from flask_restx import Namespace, Resource

from core.errors import ValidationError
from services.admin_service import AdminService
from utils.rbac import role_required
from utils.pagination import paginated_response, parse_pagination_args

ns = Namespace("admin", description="Administration: users, models, audit logs, platform stats")
admin_service = AdminService()


@ns.route("/users")
class AdminUsersResource(Resource):
    @role_required("admin")
    def get(self):
        page, per_page = parse_pagination_args(request.args)
        pagination = admin_service.list_users(
            page=page, per_page=per_page,
            search=request.args.get("search"), role=request.args.get("role"),
        )
        return paginated_response(pagination, lambda u: u.to_public_dict())


@ns.route("/users/<string:user_id>/role")
class AdminUserRoleResource(Resource):
    @role_required("admin")
    def patch(self, user_id):
        role = (request.get_json() or {}).get("role")
        if not role:
            raise ValidationError("role is required.")
        user = admin_service.set_user_role(get_jwt_identity(), user_id, role)
        return {"user": user.to_public_dict()}


@ns.route("/users/<string:user_id>/status")
class AdminUserStatusResource(Resource):
    @role_required("admin")
    def patch(self, user_id):
        is_active = (request.get_json() or {}).get("isActive")
        if is_active is None:
            raise ValidationError("isActive is required.")
        user = admin_service.set_user_active(get_jwt_identity(), user_id, bool(is_active))
        return {"user": user.to_public_dict()}


@ns.route("/users/<string:user_id>")
class AdminUserDetailResource(Resource):
    @role_required("admin")
    def delete(self, user_id):
        admin_service.delete_user(get_jwt_identity(), user_id)
        return {"message": "User deleted."}


@ns.route("/audit-logs")
class AdminAuditLogsResource(Resource):
    @role_required("admin")
    def get(self):
        page, per_page = parse_pagination_args(request.args)
        pagination = admin_service.list_audit_logs(page=page, per_page=per_page, action=request.args.get("action"))
        return paginated_response(pagination, lambda log: log.to_dict())


@ns.route("/model-versions/<string:model_type>")
class AdminModelVersionsResource(Resource):
    @role_required("admin")
    def get(self, model_type):
        versions = admin_service.list_model_versions(model_type)
        return {"versions": [v.to_dict() for v in versions]}


@ns.route("/model-versions/<string:version_id>/activate")
class AdminActivateModelVersionResource(Resource):
    @role_required("admin")
    def post(self, version_id):
        version = admin_service.activate_model_version(version_id)
        return {"version": version.to_dict()}


@ns.route("/stats")
class AdminStatsResource(Resource):
    @role_required("admin")
    def get(self):
        return {"stats": admin_service.platform_stats()}

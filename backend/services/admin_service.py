from core.errors import NotFoundError, ValidationError
from core.extensions import db
from repositories.user_repository import UserRepository
from repositories.system_repository import AuditLogRepository, ModelVersionRepository
from repositories.analysis_repository import AnalysisJobRepository
from models.user import UserRole
from models.analysis import JobStatus


class AdminService:
    def __init__(self):
        self.users = UserRepository()
        self.audit = AuditLogRepository()
        self.model_versions = ModelVersionRepository()
        self.jobs = AnalysisJobRepository()

    # ---- User management ----

    def list_users(self, page=1, per_page=20, search=None, role=None):
        return self.users.list_paginated(page=page, per_page=per_page, search=search, role=role)

    def set_user_role(self, admin_user_id, target_user_id, role):
        user = self.users.get_by_id(target_user_id)
        if not user:
            raise NotFoundError("User not found.")
        try:
            user.role = UserRole(role)
        except ValueError:
            raise ValidationError("Invalid role.")
        self.users.save(user)
        self.audit.log(admin_user_id, "admin.user.role_changed", metadata={"targetUserId": str(target_user_id), "role": role})
        return user

    def set_user_active(self, admin_user_id, target_user_id, is_active):
        user = self.users.get_by_id(target_user_id)
        if not user:
            raise NotFoundError("User not found.")
        user.is_active = is_active
        self.users.save(user)
        self.audit.log(
            admin_user_id, "admin.user.status_changed",
            metadata={"targetUserId": str(target_user_id), "isActive": is_active},
        )
        return user

    def delete_user(self, admin_user_id, target_user_id):
        user = self.users.get_by_id(target_user_id)
        if not user:
            raise NotFoundError("User not found.")
        self.users.delete(user)
        self.audit.log(admin_user_id, "admin.user.deleted", metadata={"targetUserId": str(target_user_id)})

    # ---- Audit logs ----

    def list_audit_logs(self, page=1, per_page=50, action=None):
        return self.audit.list_paginated(page=page, per_page=per_page, action=action)

    # ---- Model versions ----

    def list_model_versions(self, model_type):
        return self.model_versions.list_by_type(model_type)

    def register_model_version(self, model_type, version_label, weights_path, is_placeholder, notes=None):
        version = self.model_versions.create(
            model_type=model_type,
            version_label=version_label,
            weights_path=weights_path,
            is_placeholder=is_placeholder,
            notes=notes,
        )
        return version

    def activate_model_version(self, version_id):
        version = self.model_versions.get_by_id(version_id)
        if not version:
            raise NotFoundError("Model version not found.")
        self.model_versions.activate(version)
        return version

    # ---- Platform statistics ----

    def platform_stats(self):
        total_users = self.users.model.query.count()
        active_users = self.users.model.query.filter_by(is_active=True).count()
        total_jobs = self.jobs.model.query.count()
        completed_jobs = self.jobs.model.query.filter_by(status=JobStatus.COMPLETED).count()
        failed_jobs = self.jobs.model.query.filter_by(status=JobStatus.FAILED).count()

        return {
            "totalUsers": total_users,
            "activeUsers": active_users,
            "totalAnalyses": total_jobs,
            "completedAnalyses": completed_jobs,
            "failedAnalyses": failed_jobs,
        }

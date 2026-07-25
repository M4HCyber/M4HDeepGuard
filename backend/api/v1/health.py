from flask_restx import Namespace, Resource
from core.extensions import db, get_redis

ns = Namespace("health", description="Service health checks")


@ns.route("")
class HealthResource(Resource):
    def get(self):
        checks = {"database": "unknown", "redis": "unknown"}
        status_ok = True

        try:
            db.session.execute(db.text("SELECT 1"))
            checks["database"] = "ok"
        except Exception:
            checks["database"] = "error"
            status_ok = False

        try:
            get_redis().ping()
            checks["redis"] = "ok"
        except Exception:
            checks["redis"] = "error"
            status_ok = False

        return {
            "status": "healthy" if status_ok else "unhealthy",
            "service": "M4HDeepGuard API",
            "checks": checks,
        }, (200 if status_ok else 503)

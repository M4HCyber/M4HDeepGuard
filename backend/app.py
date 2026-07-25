"""
M4HDeepGuard - Flask application factory.
"""
import os
from flask import Flask, jsonify
from flask_restx import Api

from core.config import get_config
from core.extensions import db, jwt, cors, migrate, limiter, init_redis
from core.logging_config import configure_logging
from core.errors import register_error_handlers, AuthenticationError

authorizations = {
    "Bearer": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "description": "Type in the *'Value'* input box below: **'Bearer &lt;JWT&gt;'**",
    }
}


def create_app(config_object=None):
    app = Flask(__name__)
    app.config.from_object(config_object or get_config())

    configure_logging(app)

    # ---- Extensions ----
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )
    limiter.init_app(app)
    init_redis(app)

    register_error_handlers(app)
    _register_jwt_callbacks(app)

    # ---- API (Swagger via Flask-RESTX) ----
    api = Api(
        app,
        version="1.0",
        title="M4HDeepGuard API",
        description="AI-Powered Deepfake Voice & Video Detection API",
        doc="/api/v1/docs",
        prefix="/api/v1",
        authorizations=authorizations,
        security="Bearer",
    )

    from api.v1.auth import ns as auth_ns
    from api.v1.analysis import ns as analysis_ns
    from api.v1.history import ns as history_ns
    from api.v1.reports import ns as reports_ns
    from api.v1.profile import ns as profile_ns
    from api.v1.admin import ns as admin_ns
    from api.v1.health import ns as health_ns
    from api.v1.media import ns as media_ns

    api.add_namespace(health_ns, path="/health")
    api.add_namespace(auth_ns, path="/auth")
    api.add_namespace(analysis_ns, path="/analysis")
    api.add_namespace(history_ns, path="/history")
    api.add_namespace(reports_ns, path="/reports")
    api.add_namespace(profile_ns, path="/profile")
    api.add_namespace(admin_ns, path="/admin")
    api.add_namespace(media_ns, path="/media")

    # Ensure upload/report/model directories exist
    for folder_key in ("UPLOAD_FOLDER", "REPORTS_FOLDER", "MODEL_WEIGHTS_FOLDER"):
        os.makedirs(app.config[folder_key], exist_ok=True)

    return app


def _register_jwt_callbacks(app):
    from core.extensions import get_redis

    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload):
        jti = jwt_payload["jti"]
        return get_redis().get(f"blocklist:{jti}") is not None

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify(AuthenticationError("Token has expired.").to_dict()), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(reason):
        return jsonify(AuthenticationError("Invalid token.").to_dict()), 401

    @jwt.unauthorized_loader
    def missing_token_callback(reason):
        return jsonify(AuthenticationError("Authentication required.").to_dict()), 401


if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=app.config.get("DEBUG", False))
else:
    # Imported by Gunicorn as `app:app` in production/dev; tests import
    # create_app directly instead and build their own instance.
    app = create_app()

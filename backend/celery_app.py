"""
M4HDeepGuard - Celery application, bound to the Flask app context so
tasks can use the same services/repositories/db session as the API.
"""
from celery import Celery

from app import create_app


def make_celery():
    flask_app = create_app()
    celery_app = Celery(
        flask_app.import_name,
        broker=flask_app.config["CELERY_BROKER_URL"],
        backend=flask_app.config["CELERY_RESULT_BACKEND"],
    )
    celery_app.conf.update(
        task_serializer="json",
        result_serializer="json",
        accept_content=["json"],
        timezone="UTC",
        enable_utc=True,
        task_track_started=True,
        worker_max_tasks_per_child=50,  # recycle workers to avoid TF memory creep
        broker_connection_retry_on_startup=True,
    )

    class ContextTask(celery_app.Task):
        def __call__(self, *args, **kwargs):
            with flask_app.app_context():
                return self.run(*args, **kwargs)

    celery_app.Task = ContextTask
    celery_app.flask_app = flask_app
    return celery_app


celery = make_celery()

# Import task modules so Celery registers them
from tasks import analysis_tasks  # noqa: E402,F401

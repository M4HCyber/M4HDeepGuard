"""
M4HDeepGuard - Shared pytest fixtures.
Uses SQLite in-memory DB and fakeredis so the suite runs fast with no
external services required.
"""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pytest
import fakeredis

import core.extensions as ext


class _FakeRedisShim:
    """Matches the subset of the `redis` module surface init_redis() uses."""

    @staticmethod
    def from_url(url, decode_responses=True):
        return fakeredis.FakeStrictRedis(decode_responses=decode_responses)


ext.redis_lib = _FakeRedisShim

from core.config import TestingConfig  # noqa: E402
import app as app_module  # noqa: E402


@pytest.fixture()
def app():
    flask_app = app_module.create_app(TestingConfig)
    with flask_app.app_context():
        from core.extensions import db
        db.create_all()
        yield flask_app
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def registered_user(client):
    payload = {"email": "test@example.com", "password": "Passw0rd1", "fullName": "Test User"}
    client.post("/api/v1/auth/register", json=payload)
    return payload


@pytest.fixture()
def auth_headers(client, registered_user):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": registered_user["email"], "password": registered_user["password"]},
    )
    token = resp.get_json()["accessToken"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def admin_headers(client, app):
    from core.extensions import db
    from models.user import User, UserRole

    with app.app_context():
        user = User(email="admin@example.com", full_name="Admin User", role=UserRole.ADMIN)
        user.set_password("AdminPass1")
        db.session.add(user)
        db.session.commit()

    resp = client.post(
        "/api/v1/auth/login", json={"email": "admin@example.com", "password": "AdminPass1"}
    )
    token = resp.get_json()["accessToken"]
    return {"Authorization": f"Bearer {token}"}

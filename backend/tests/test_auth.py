"""Tests for /api/v1/auth endpoints."""


def test_register_creates_user(client):
    resp = client.post(
        "/api/v1/auth/register",
        json={"email": "new@example.com", "password": "Passw0rd1", "fullName": "New User"},
    )
    assert resp.status_code == 201
    body = resp.get_json()
    assert body["user"]["email"] == "new@example.com"
    assert body["user"]["isEmailVerified"] is False


def test_register_rejects_weak_password(client):
    resp = client.post(
        "/api/v1/auth/register",
        json={"email": "weak@example.com", "password": "short", "fullName": "Weak Pw"},
    )
    assert resp.status_code == 422


def test_register_ignores_confirm_password_field(client):
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": "confirm@example.com",
            "password": "Passw0rd1",
            "fullName": "Confirm Password",
            "confirmPassword": "Passw0rd1",
        },
    )
    assert resp.status_code == 201


def test_register_rejects_duplicate_email(client, registered_user):
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": registered_user["email"],
            "password": "Passw0rd1",
            "fullName": "Duplicate",
        },
    )
    assert resp.status_code == 409


def test_login_success(client, registered_user):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": registered_user["email"], "password": registered_user["password"]},
    )
    assert resp.status_code == 200
    assert "accessToken" in resp.get_json()


def test_login_wrong_password_returns_401(client, registered_user):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": registered_user["email"], "password": "WrongPassword1"},
    )
    assert resp.status_code == 401
    assert resp.get_json()["error"]["code"] == "AUTHENTICATION_ERROR"


def test_login_nonexistent_user_returns_401(client):
    resp = client.post(
        "/api/v1/auth/login", json={"email": "nobody@example.com", "password": "Whatever1"}
    )
    assert resp.status_code == 401


def test_me_requires_auth(client):
    resp = client.get("/api/v1/auth/me")
    assert resp.status_code == 401


def test_me_returns_current_user(client, auth_headers):
    resp = client.get("/api/v1/auth/me", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.get_json()["user"]["email"] == "test@example.com"


def test_logout_revokes_token(client, auth_headers):
    resp = client.post("/api/v1/auth/logout", headers=auth_headers)
    assert resp.status_code == 200

    # The same access token should now be rejected (blocklisted).
    resp2 = client.get("/api/v1/auth/me", headers=auth_headers)
    assert resp2.status_code == 401


def test_forgot_password_always_returns_200(client):
    """Should not reveal whether the account exists (anti-enumeration)."""
    resp = client.post("/api/v1/auth/forgot-password", json={"email": "ghost@example.com"})
    assert resp.status_code == 200


def test_reset_password_with_invalid_token(client):
    resp = client.post(
        "/api/v1/auth/reset-password", json={"token": "not-a-real-token", "password": "NewPassw0rd1"}
    )
    assert resp.status_code == 422

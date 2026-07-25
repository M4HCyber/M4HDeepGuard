"""Tests for /api/v1/profile endpoints."""


def test_get_profile(client, auth_headers):
    resp = client.get("/api/v1/profile", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.get_json()["user"]["email"] == "test@example.com"


def test_update_profile_name(client, auth_headers):
    resp = client.patch("/api/v1/profile", json={"fullName": "Updated Name"}, headers=auth_headers)
    assert resp.status_code == 200
    assert resp.get_json()["user"]["fullName"] == "Updated Name"


def test_change_password_wrong_current(client, auth_headers):
    resp = client.post(
        "/api/v1/profile/change-password",
        json={"currentPassword": "WrongOne1", "newPassword": "NewPassw0rd1"},
        headers=auth_headers,
    )
    assert resp.status_code == 401


def test_change_password_success(client, auth_headers, registered_user):
    resp = client.post(
        "/api/v1/profile/change-password",
        json={"currentPassword": registered_user["password"], "newPassword": "BrandNewPass1"},
        headers=auth_headers,
    )
    assert resp.status_code == 200


def test_update_theme_settings(client, auth_headers):
    resp = client.patch("/api/v1/profile/settings", json={"theme": "dark"}, headers=auth_headers)
    assert resp.status_code == 200
    assert resp.get_json()["settings"]["theme"] == "dark"

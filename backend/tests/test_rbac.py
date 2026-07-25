"""Tests for role-based access control and admin endpoints."""


def test_regular_user_cannot_access_admin_stats(client, auth_headers):
    resp = client.get("/api/v1/admin/stats", headers=auth_headers)
    assert resp.status_code == 403
    assert resp.get_json()["error"]["code"] == "AUTHORIZATION_ERROR"


def test_admin_can_access_admin_stats(client, admin_headers):
    resp = client.get("/api/v1/admin/stats", headers=admin_headers)
    assert resp.status_code == 200
    assert "totalUsers" in resp.get_json()["stats"]


def test_admin_can_list_users(client, admin_headers, registered_user):
    resp = client.get("/api/v1/admin/users", headers=admin_headers)
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["pagination"]["totalItems"] >= 1


def test_unauthenticated_request_rejected(client):
    resp = client.get("/api/v1/admin/stats")
    assert resp.status_code == 401

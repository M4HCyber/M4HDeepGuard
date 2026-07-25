"""Tests for /api/v1/analysis and dashboard endpoints."""
import io


def test_dashboard_stats_empty_for_new_user(client, auth_headers):
    resp = client.get("/api/v1/analysis/dashboard-stats", headers=auth_headers)
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["stats"]["totalAnalyses"] == 0
    assert body["recentAnalyses"] == []


def test_upload_rejects_unsupported_format(client, auth_headers):
    data = {"file": (io.BytesIO(b"not a real media file"), "malware.exe")}
    resp = client.post(
        "/api/v1/analysis/upload",
        data=data,
        headers=auth_headers,
        content_type="multipart/form-data",
    )
    assert resp.status_code == 422


def test_upload_requires_auth(client):
    data = {"file": (io.BytesIO(b"fake"), "clip.mp4")}
    resp = client.post("/api/v1/analysis/upload", data=data, content_type="multipart/form-data")
    assert resp.status_code == 401


def test_history_empty_list(client, auth_headers):
    resp = client.get("/api/v1/history", headers=auth_headers)
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["items"] == []
    assert body["pagination"]["totalItems"] == 0


def test_history_requires_auth(client):
    resp = client.get("/api/v1/history")
    assert resp.status_code == 401


def test_job_not_found_returns_404(client, auth_headers):
    resp = client.get(
        "/api/v1/analysis/jobs/00000000-0000-0000-0000-000000000000", headers=auth_headers
    )
    assert resp.status_code == 404

"""Tests for /api/v1/health."""


def test_health_check_returns_healthy(client):
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["status"] == "healthy"
    assert body["checks"]["database"] == "ok"
    assert body["checks"]["redis"] == "ok"

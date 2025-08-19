from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_healthz():
    resp = client.get("/healthz")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}

def test_ecog_normalize_valid():
    resp = client.post("/api/ecog/normalize", json={"score": 2})
    data = resp.json()
    assert resp.status_code == 200
    assert data["score"] == 2
    assert "ECOG 2" in data["label"]

def test_ecog_normalize_invalid():
    resp = client.post("/api/ecog/normalize", json={"score": 9})
    assert resp.status_code == 422

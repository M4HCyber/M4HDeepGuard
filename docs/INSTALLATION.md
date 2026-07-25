# Installation Guide

## Prerequisites

- Docker & Docker Compose (recommended path), **or**
- Python 3.11+, Node.js 20+, PostgreSQL 16, Redis 7 (manual path)

## Option A: Docker Compose (recommended)

```bash
cp .env.example .env
docker compose up --build
```

This starts: `postgres`, `redis`, `backend` (Flask dev server, hot reload via
mounted volume), `worker` (Celery), and `frontend` (Vite dev server, hot
reload). First boot runs database migrations automatically.

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Swagger UI: http://localhost:5000/api/v1/docs

## Option B: Manual setup (no Docker)

### 1. Database & Redis

Install and start PostgreSQL and Redis locally, then create a database:

```sql
CREATE DATABASE m4hdeepguard;
CREATE USER m4hdeepguard WITH PASSWORD 'm4hdeepguard';
GRANT ALL PRIVILEGES ON DATABASE m4hdeepguard TO m4hdeepguard;
```

### 2. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate         # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp ../.env.example .env          # edit DATABASE_URL, REDIS_URL, etc. for localhost
export FLASK_ENV=development
flask db upgrade                  # run migrations
python app.py                     # starts on :5000
```

In a second terminal, start the Celery worker:

```bash
cd backend
source venv/bin/activate
celery -A celery_app.celery worker --loglevel=INFO
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                       # starts on :5173, proxies /api to :5000
```

## Verifying the install

```bash
curl http://localhost:5000/api/v1/health
# {"status": "healthy", "checks": {"database": "ok", "redis": "ok"}, ...}
```

Then visit http://localhost:5173, register an account, and try uploading a
short video or audio clip from the Upload page.

## Running Tests

```bash
# Backend
cd backend
pip install pytest fakeredis
pytest -v

# Frontend
cd frontend
npm run test
```

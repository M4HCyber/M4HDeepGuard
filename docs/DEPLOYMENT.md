# Deployment Guide

## Overview

Production deployment uses `docker-compose.prod.yml`, which differs from the
dev compose file in three ways:

1. The frontend is **built** (static assets) and served by its own Nginx container, not the Vite dev server.
2. The backend runs under **Gunicorn** (4 workers, 2 threads each) instead of the Flask dev server.
3. A top-level **Nginx reverse proxy** container fronts both services, terminates TLS, and applies rate limiting.

```
Internet → Nginx (reverse proxy, :80/:443) → frontend (Nginx, static build)
                                            → backend (Gunicorn) → Postgres, Redis
                                                                  → Celery workers (x2)
```

## Steps

### 1. Prepare environment

```bash
cp .env.example .env
```

Edit `.env` and set real values for:
- `SECRET_KEY`, `JWT_SECRET_KEY` — generate with `python -c "import secrets; print(secrets.token_hex(32))"`
- `POSTGRES_PASSWORD` — a strong password
- `CORS_ORIGINS`, `FRONTEND_URL` — your real domain(s)
- `MAIL_*` — real SMTP credentials (required for email verification / password reset to actually send)

### 2. TLS Certificates

Place your certificate and key at:
```
docker/nginx/ssl/fullchain.pem
docker/nginx/ssl/privkey.pem
```

Then extend `docker/nginx/nginx.conf` with a `listen 443 ssl;` server block
referencing those paths (a `certbot`/Let's Encrypt sidecar container is a
common way to obtain and renew them automatically — not included by default
here to keep the compose file portable across environments).

### 3. Build and start

```bash
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

This will:
- Build the backend image (includes TensorFlow, OpenCV, Librosa — expect a multi-minute build)
- Build the frontend image (Vite production build → static Nginx)
- Run `flask db upgrade` automatically before starting Gunicorn
- Start 2 Celery worker replicas

### 4. Verify

```bash
curl http://your-domain/health
docker compose -f docker-compose.prod.yml ps     # all services should show "healthy"
docker compose -f docker-compose.prod.yml logs -f backend
```

### 5. Create an admin user

There's no public "become admin" endpoint (by design). Promote a user directly:

```bash
docker compose -f docker-compose.prod.yml exec backend python -c "
from app import create_app
from core.extensions import db
from models.user import User, UserRole

app = create_app()
with app.app_context():
    user = User.query.filter_by(email='you@example.com').first()
    user.role = UserRole.ADMIN
    db.session.commit()
    print('Promoted', user.email, 'to admin')
"
```

## Scaling

- **Backend**: increase Gunicorn `--workers` or run multiple `backend` container replicas behind the Nginx upstream.
- **Celery workers**: increase `deploy.replicas` in `docker-compose.prod.yml`, or run on separate GPU-equipped hosts once real model weights are in use.
- **Database**: for high load, move Postgres to a managed service (RDS, Cloud SQL) and point `DATABASE_URL` at it instead of the bundled container.

## Zero-downtime updates

```bash
docker compose -f docker-compose.prod.yml pull      # if using a registry
docker compose -f docker-compose.prod.yml up -d --build --no-deps backend worker frontend
```

## Backups

```bash
docker compose -f docker-compose.prod.yml exec postgres \
  pg_dump -U m4hdeepguard m4hdeepguard > backup_$(date +%F).sql
```

## Rolling back model versions

Model versioning is tracked in the `model_versions` table and manageable via
the Admin Panel (`/admin`) or the `/api/v1/admin/model-versions/*` endpoints —
activating a previous version takes effect on the next inference job without
a redeploy.

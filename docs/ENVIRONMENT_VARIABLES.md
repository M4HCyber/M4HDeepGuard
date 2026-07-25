# Environment Variables Reference

All variables are read by `backend/core/config.py`. Copy `.env.example` to
`.env` and fill in real values before deploying.

| Variable | Default | Description |
|---|---|---|
| `FLASK_ENV` | `development` | `development` \| `testing` \| `production` — selects the config class |
| `SECRET_KEY` | *(insecure default)* | Flask session/signing secret. **Must** be changed in production. |
| `JWT_SECRET_KEY` | *(insecure default)* | Signs JWT access/refresh tokens. **Must** be changed and kept different from `SECRET_KEY`. |
| `DATABASE_URL` | local Postgres | SQLAlchemy connection string |
| `DB_POOL_SIZE` | `10` | SQLAlchemy connection pool size |
| `DB_MAX_OVERFLOW` | `20` | Max overflow connections beyond pool size |
| `REDIS_URL` | `redis://redis:6379/0` | Used for Celery broker/backend, JWT blocklist, rate limiting |
| `CELERY_BROKER_URL` | = `REDIS_URL` | Override if using a separate broker |
| `CELERY_RESULT_BACKEND` | = `REDIS_URL` | Override if using a separate result backend |
| `JWT_ACCESS_MIN` | `15` | Access token lifetime, minutes |
| `JWT_REFRESH_DAYS` | `7` | Refresh token lifetime, days |
| `JWT_COOKIE_SECURE` | `true` | Set `false` only for local HTTP development |
| `UPLOAD_FOLDER` | `/data/uploads` | Where uploaded media is stored |
| `REPORTS_FOLDER` | `/data/reports` | Where generated PDFs and visualization images are stored |
| `MODEL_WEIGHTS_FOLDER` | `/data/models` | Where trained model weight files should be placed |
| `MAX_UPLOAD_MB` | `250` | Max upload size in megabytes |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated list of allowed frontend origins |
| `MAIL_SERVER` / `MAIL_PORT` / `MAIL_USE_TLS` / `MAIL_USERNAME` / `MAIL_PASSWORD` / `MAIL_DEFAULT_SENDER` | — | SMTP config for verification/reset emails. If `MAIL_USERNAME` is unset, emails are logged instead of sent (dev-friendly). |
| `FRONTEND_URL` | `http://localhost:5173` | Used to build verification/reset links embedded in emails |
| `LOG_LEVEL` | `INFO` | Python logging level |
| `ML_PLACEHOLDER_MODE` | `true` | Set `false` only after real trained weights + an active `ModelVersion` row are in place |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | — | Used by the `postgres` container itself (docker-compose only) |

## Frontend

The frontend needs no build-time environment variables in production (it's
a static build served behind the same-origin reverse proxy, so `/api` calls
resolve automatically). For local dev, `vite.config.js` reads
`VITE_API_PROXY_TARGET` to know where to proxy `/api` requests (defaults to
`http://localhost:5000`).

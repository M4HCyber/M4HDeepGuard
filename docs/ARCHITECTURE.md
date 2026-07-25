# Architecture

## System Diagram

```
Browser (React SPA)
      │ HTTPS
      ▼
Nginx (reverse proxy, prod only)
      │
      ├──► Frontend container (static build, Nginx)
      │
      └──► Backend (Flask + Gunicorn)
                │
                ├──► PostgreSQL   (source of truth)
                ├──► Redis        (Celery broker/backend, JWT blocklist, rate limiting)
                └──► Celery Workers ──► ML pipeline (TensorFlow/OpenCV/Librosa)
```

## Backend: Layered Architecture

```
api/          Flask-RESTX namespaces — thin controllers, no business logic
services/     Business logic, framework-agnostic, unit-testable in isolation
repositories/ SQLAlchemy data access — the only layer that queries the DB directly
models/       SQLAlchemy ORM models
ml/           Inference pipeline (preprocessing, model architectures, detectors)
tasks/        Celery task definitions — call the same services as the API
schemas/      Marshmallow request/response validation
core/         Config, extensions, logging, centralized error handling
utils/        Cross-cutting helpers (security tokens, file validation, RBAC, pagination)
```

**Rule:** routes call services, services call repositories, repositories touch
the database. Celery tasks call services directly (not through HTTP), so
there's exactly one implementation of every business rule.

## Frontend: Feature-Based Architecture

```
app/                Router, layout shell, providers
features/<name>/    Self-contained: components, hooks, api/ (per-feature API calls)
components/ui/      Shared design-system primitives used by every feature
store/               Zustand stores — client/UI state only
services/            Axios client — shared across all features
```

**Rule:** server state lives in React Query; client/UI state lives in Zustand.
Neither duplicates the other.

## Authentication Flow

1. Login issues a short-lived **access token** (~15 min, kept in memory only)
   and a long-lived **refresh token** (~7 days, httpOnly cookie).
2. Every API request attaches the access token via an Axios interceptor.
3. On a 401, the interceptor calls `/auth/refresh` (using the httpOnly
   cookie) to get a new access token, then retries the original request once.
4. Logout adds the current token's `jti` to a Redis blocklist for the
   remainder of its natural expiry, so it can't be replayed even if leaked.

## Detection Job Lifecycle

1. `POST /analysis/upload` validates the file (extension + magic bytes),
   stores it with a randomized filename outside the web root, creates an
   `AnalysisJob` row (`status=queued`), and enqueues a Celery task. Returns
   `202 Accepted` with the job ID immediately — inference never blocks the
   request.
2. The frontend polls `GET /analysis/jobs/:id` (via React Query's
   `refetchInterval`) until status leaves `queued`/`processing`.
3. The Celery worker loads the appropriate detector (`VideoDetector` /
   `AudioDetector`), runs the full pipeline, writes a `DetectionResult` row,
   and flips the job to `completed` (or `failed` with the error captured).
4. A `Notification` row is created either way, surfaced in the topbar.
5. The user can then generate a branded PDF via `POST /reports/:id/pdf`.

## Why Placeholder ML Mode

Real deepfake-detection weights require training on datasets like
FaceForensics++, DFDC, or ASVspoof on GPU infrastructure — outside what this
environment can produce. Rather than fake a result, the system runs the
*real* preprocessing and architecture end-to-end, but with untrained weights,
and labels every result produced this way (`raw_model_output.placeholder =
true`, surfaced in the API, UI, and PDF report). See
[`backend/ml/README.md`](../backend/ml/README.md) for how to go live.

## Data Model

```
Users 1───N AnalysisJobs 1───1 DetectionResults
Users 1───1 UserSettings
Users 1───N AuditLogs
Users 1───N Notifications
AnalysisJobs N───1 ModelVersions
```

## Security Layers

- Transport: TLS termination at the Nginx reverse proxy (prod)
- AuthN: JWT (access + refresh), bcrypt password hashing (cost 12)
- AuthZ: `@role_required('admin')` decorator checking the `role` JWT claim
- Input: Marshmallow schema validation on every mutating endpoint
- File upload: extension allowlist + magic-byte sniffing + size cap +
  randomized storage filenames outside the web root
- Rate limiting: Flask-Limiter (Redis-backed), stricter limits on auth
  endpoints; a second layer at the Nginx reverse proxy in production
- Audit trail: every auth event, profile change, and admin action is logged
  to the `AuditLogs` table

# API Reference

Full interactive Swagger/OpenAPI docs are served live at `/api/v1/docs` by
the running backend (Flask-RESTX). This file is a quick static reference.

Base URL: `/api/v1`

All error responses share this shape:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": {...} } }
```

## Auth (`/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create account, sends verification email |
| POST | `/auth/login` | — | Returns access token; sets refresh cookie if `rememberMe` |
| POST | `/auth/refresh` | refresh token (cookie) | Issues a new access token |
| POST | `/auth/logout` | access token | Revokes current token (Redis blocklist) |
| POST | `/auth/verify-email` | — | Consumes email verification token |
| POST | `/auth/resend-verification` | — | Resends verification email |
| POST | `/auth/forgot-password` | — | Sends password reset email (anti-enumeration: always 200) |
| POST | `/auth/reset-password` | — | Consumes reset token, sets new password |
| GET | `/auth/me` | access token | Returns current user |

## Analysis (`/analysis`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/analysis/upload` | access token | Multipart file upload, creates job, enqueues detection |
| GET | `/analysis/jobs/:id` | access token | Poll job status/result |
| POST | `/analysis/jobs/:id/pin` | access token | Toggle pin |
| POST | `/analysis/jobs/:id/favorite` | access token | Toggle favorite |
| GET | `/analysis/dashboard-stats` | access token | Counts by status + 5 most recent jobs |

## History (`/history`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/history` | access token | Paginated, filterable, sortable job list. Query params: `page`, `perPage`, `search`, `status`, `mediaType`, `sortBy`, `sortDir` |
| DELETE | `/history/:id` | access token | Delete an analysis and its result |
| GET | `/history/export/csv` | access token | CSV export of the user's history |

## Reports (`/reports`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/reports/:jobId/pdf` | access token | Generates and streams a branded PDF (only for completed jobs) |

## Media (`/media`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/media/reports/:filename` | access token | Serves Grad-CAM/MFCC visualization images |

## Profile (`/profile`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/profile` | access token | Current user + settings |
| PATCH | `/profile` | access token | Update full name / avatar |
| POST | `/profile/change-password` | access token | Change password |
| PATCH | `/profile/settings` | access token | Update theme / notification preferences |
| GET | `/profile/activity` | access token | Recent audit log entries for this user |
| GET | `/profile/notifications` | access token | List notifications (`?unreadOnly=true` supported) |
| POST | `/profile/notifications/mark-all-read` | access token | Mark all as read |

## Admin (`/admin`) — all require `role: admin`

| Method | Path | Description |
|---|---|---|
| GET | `/admin/users` | Paginated user list, filterable by `search`/`role` |
| PATCH | `/admin/users/:id/role` | Change a user's role |
| PATCH | `/admin/users/:id/status` | Activate/suspend a user |
| DELETE | `/admin/users/:id` | Delete a user |
| GET | `/admin/audit-logs` | Platform-wide audit log, filterable by `action` |
| GET | `/admin/model-versions/:modelType` | List versions for `video_efficientnet_b4` or `audio_cnn_lstm` |
| POST | `/admin/model-versions/:versionId/activate` | Activate a model version |
| GET | `/admin/stats` | Platform-wide statistics |

## Health

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | Checks DB + Redis connectivity, used by container healthchecks |

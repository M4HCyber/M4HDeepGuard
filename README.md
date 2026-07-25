<<<<<<< HEAD
# 🛡️ M4HDeepGuard

**AI-Powered Deepfake Voice & Video Detection for Social Engineering Defense**

M4HDeepGuard is a full-stack SaaS platform that analyzes uploaded video and audio
for signs of AI-generated (deepfake) manipulation, returning an explainable
verdict — not just a binary yes/no — so individuals, journalists, financial
institutions, and security teams can catch synthetic-media social engineering
attacks before they succeed.

---

## ⚠️ Important: Model Weights

This repository ships a **complete, production-architected inference pipeline**
(frame extraction, face detection, EfficientNet-B4 + temporal aggregation for
video; MFCC/Mel-spectrogram extraction + CNN-LSTM for audio; Grad-CAM
explainability) but **does not include trained deepfake-detection weights**.
Training those requires GPU infrastructure and labeled datasets (e.g.
FaceForensics++, DFDC, ASVspoof) outside the scope of this repository.

Until real weights are supplied, the system runs in **placeholder mode** — the
full pipeline executes end-to-end, but results are clearly labeled as
placeholder output. See [`backend/ml/README.md`](backend/ml/README.md) for how
to plug in trained weights.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (JavaScript, no TypeScript), Vite, Tailwind CSS, Framer Motion, TanStack Query, Zustand |
| Backend | Python, Flask, Flask-RESTX, SQLAlchemy, PostgreSQL, Redis, Celery |
| ML | TensorFlow, OpenCV, Librosa |
| Infra | Docker, Docker Compose, Nginx, Gunicorn |

## Quick Start (Development)

```bash
git clone <this-repo>
cd m4hdeepguard
cp .env.example .env    # edit values as needed
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api/v1
- Swagger docs: http://localhost:5000/api/v1/docs

See [`docs/INSTALLATION.md`](docs/INSTALLATION.md) for a from-scratch, no-Docker setup.

## Production Deployment

```bash
cp .env.example .env    # fill in real secrets, DB password, SMTP, etc.
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for full details, including TLS setup.

## Documentation

- [`docs/INSTALLATION.md`](docs/INSTALLATION.md) — local dev setup (with and without Docker)
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — production deployment guide
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system architecture
- [`docs/API.md`](docs/API.md) — API reference (also live at `/api/v1/docs`)
- [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md) — full env var reference
- [`docs/FOLDER_STRUCTURE.md`](docs/FOLDER_STRUCTURE.md) — project layout explained
- [`backend/ml/README.md`](backend/ml/README.md) — ML pipeline & model weights

## Testing

```bash
# Backend
cd backend && pip install -r requirements.txt pytest fakeredis && pytest

# Frontend
cd frontend && npm install && npm run test
```

## License

Proprietary — for portfolio/demonstration purposes.
=======
# M4HDeepGuard
AI-powered platform that analyzes uploaded video/audio to detect deepfakes and AI-generated voice clones, aimed at social-engineering defense for individuals, journalists, financial institutions, and security teams.
>>>>>>> 7aeb99a59575299a321f3098967ecf8f9c31bcc9

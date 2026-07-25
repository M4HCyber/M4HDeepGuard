# Folder Structure

```
m4hdeepguard/
├── backend/
│   ├── api/v1/              # Flask-RESTX route namespaces (thin controllers)
│   │   ├── auth.py
│   │   ├── analysis.py
│   │   ├── history.py
│   │   ├── reports.py
│   │   ├── profile.py
│   │   ├── admin.py
│   │   ├── media.py
│   │   └── health.py
│   ├── services/             # Business logic, framework-agnostic
│   ├── repositories/         # SQLAlchemy data access layer
│   ├── models/                # SQLAlchemy ORM models
│   ├── ml/
│   │   ├── video/            # Frame extraction, EfficientNet-B4 model, Grad-CAM
│   │   ├── audio/             # MFCC/Mel extraction, CNN-LSTM model
│   │   ├── base.py           # Shared detector interface
│   │   └── README.md          # Placeholder-mode explanation, how to add real weights
│   ├── tasks/                 # Celery task definitions
│   ├── schemas/                # Marshmallow request/response schemas
│   ├── core/                   # Config, extensions, logging, error handling
│   ├── utils/                   # Security tokens, file validation, RBAC, pagination
│   ├── tests/                    # Pytest suite
│   ├── app.py                    # Flask application factory
│   ├── celery_app.py              # Celery application factory
│   ├── requirements.txt
│   ├── Dockerfile                 # Backend API image
│   ├── Dockerfile.worker          # Celery worker image
│   └── pytest.ini
│
├── frontend/
│   ├── src/
│   │   ├── app/                    # Router, layout shell (Sidebar, Topbar, AppLayout)
│   │   ├── features/               # One folder per feature, each self-contained
│   │   │   ├── landing/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── upload/
│   │   │   ├── detection/
│   │   │   ├── history/
│   │   │   ├── profile/
│   │   │   └── admin/
│   │   │       └── */api/          # Feature-scoped API call modules
│   │   ├── components/ui/          # Shared design-system primitives
│   │   ├── store/                   # Zustand stores (theme, auth, ui)
│   │   ├── services/                 # Axios client
│   │   ├── tests/                     # Vitest suite
│   │   └── index.css                  # Tailwind + design tokens
│   ├── public/                          # favicon, manifest
│   ├── package.json
│   ├── vite.config.js
│   ├── vitest.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
│
├── docker/
│   ├── nginx/                 # Production reverse-proxy config
│   └── postgres/init.sql       # DB extensions on first boot
│
├── docs/                        # This documentation set
├── docker-compose.yml            # Development
├── docker-compose.prod.yml        # Production
├── .env.example
└── README.md
```

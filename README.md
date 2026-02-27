# Infra & DevOps Basics

<div align="center">

![Infra DevOps](https://img.shields.io/badge/Infra%20%26%20DevOps-Basics-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**A hands-on introduction to containerization and CI/CD — Dockerfile, Docker Compose, healthchecks, and GitHub Actions pipeline.**

[![CI](https://github.com/leolunardelli/infra-devops-basics/actions/workflows/ci.yml/badge.svg)](https://github.com/leolunardelli/infra-devops-basics/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)

[![Docker](https://img.shields.io/badge/Docker-27-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![GitHub Actions](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)](https://github.com/features/actions)
[![Nginx](https://img.shields.io/badge/Nginx-Reverse%20Proxy-009639?style=flat-square&logo=nginx&logoColor=white)](https://nginx.org/)

</div>

---

## Objective

Demonstrate foundational DevOps/infrastructure skills through a practical project: a simple Node.js API containerized with Docker, orchestrated with Docker Compose (including Nginx reverse proxy and PostgreSQL), with healthchecks and a CI/CD pipeline.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Docker Compose                     │
│                                                      │
│  ┌──────────┐    ┌──────────┐    ┌──────────────┐   │
│  │  Nginx   │───▶│  API     │───▶│  PostgreSQL  │   │
│  │  :80     │    │  :3000   │    │  :5432       │   │
│  │  proxy   │    │  Node.js │    │  database    │   │
│  └──────────┘    └──────────┘    └──────────────┘   │
│                       │                              │
│                  healthcheck                         │
│                  /api/health                          │
└─────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| **Docker** | Containerization |
| **Docker Compose** | Multi-container orchestration |
| **Node.js / Express** | Simple REST API |
| **PostgreSQL** | Database |
| **Nginx** | Reverse proxy |
| **GitHub Actions** | CI pipeline (build → test → push) |

---

## Getting Started

### Prerequisites

- Docker >= 24
- Docker Compose v2

### Quick Start

```bash
git clone https://github.com/leolunardelli/infra-devops-basics.git
cd infra-devops-basics

# Start all services
docker compose up -d

# Check health
curl http://localhost/api/health

# View logs
docker compose logs -f api

# Stop services
docker compose down
```

### Without Docker

```bash
cd api
npm install
npm start
# API available at http://localhost:3000
```

---

## Project Structure

```
infra-devops-basics/
├── api/
│   ├── src/
│   │   ├── index.js              # Express server
│   │   ├── routes/
│   │   │   ├── health.js         # Health check endpoint
│   │   │   └── items.js          # Sample CRUD routes
│   │   └── db.js                 # PostgreSQL connection
│   ├── tests/
│   │   └── health.test.js        # API tests
│   ├── Dockerfile                # Multi-stage build
│   ├── .dockerignore
│   └── package.json
├── nginx/
│   └── nginx.conf                # Reverse proxy config
├── docker-compose.yml            # Full stack orchestration
├── docker-compose.test.yml       # Test-specific overrides
├── .github/
│   ├── workflows/ci.yml
│   └── dependabot.yml
├── LICENSE
├── CHANGELOG.md
└── README.md
```

---

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Healthcheck (includes DB status) |
| `GET` | `/api/items` | List all items |
| `POST` | `/api/items` | Create item |
| `GET` | `/api/items/:id` | Get item by ID |
| `DELETE` | `/api/items/:id` | Delete item |

---

## Healthcheck

The API includes a comprehensive `/api/health` endpoint:

```json
{
  "status": "healthy",
  "uptime": 12345,
  "timestamp": "2026-02-27T12:00:00.000Z",
  "database": "connected",
  "version": "1.0.0"
}
```

Docker healthcheck is configured in both Dockerfile and Compose:

```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 10s
```

---

## CI Pipeline

```
┌───────────┐     ┌───────────┐     ┌──────────────┐     ┌─────────────┐
│  Lint     │────▶│  Test     │────▶│  Docker Build │────▶│  Push Image │
└───────────┘     └───────────┘     └──────────────┘     └─────────────┘
```

---

## Docker Details

### Multi-stage Dockerfile

```dockerfile
# Build stage — install deps
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Runtime stage — minimal image
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY src/ ./src/
EXPOSE 3000
HEALTHCHECK --interval=30s CMD curl -f http://localhost:3000/api/health || exit 1
CMD ["node", "src/index.js"]
```

### Compose Services

| Service | Image | Ports | Depends On |
|---------|-------|-------|------------|
| `nginx` | nginx:alpine | 80 | api |
| `api` | ./api (build) | 3000 | db |
| `db` | postgres:16-alpine | 5432 | — |

---

## Roadmap

- [x] Dockerfile with multi-stage build
- [x] Docker Compose with Nginx + API + PostgreSQL
- [x] Healthcheck endpoint
- [x] CI pipeline with GitHub Actions
- [ ] Add Redis caching layer
- [ ] Kubernetes manifests (k8s)
- [ ] Terraform for cloud provisioning
- [ ] Monitoring with Prometheus + Grafana

---

## Author

**Leonardo Lunardelli** — Infra & DevOps

- [GitHub](https://github.com/leolunardelli)
- [LinkedIn](https://linkedin.com/in/leolunardelli)

## License

[MIT](LICENSE)

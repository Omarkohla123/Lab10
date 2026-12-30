# Course API — CSE343 Web Development Lab 10

Dockerized Express + MongoDB REST API with Jest/Supertest tests, GitHub Actions CI, and Railway deployment with **Wait for CI**.

- **Live URL:** https://lab10-production-2e7b9fed.up.railway.app
- **Health Check:** https://lab10-production-2e7b9fed.up.railway.app/api/health
- **Full Report with Screenshots:** [LAB10_REPORT.md](LAB10_REPORT.md)

## Quick Start

### Local Tests
```bash
npm install
npm test
```

### Docker Compose (Backend + MongoDB)
```bash
docker compose up --build
```
The API runs on `http://localhost:5000` (`GET /api/health`, CRUD under `/courses`).

# CSE343 Web Development — Lab 10 Report

**Name:** Omar Kohla  
**Repository:** [https://github.com/Omarkohla123/Lab10](https://github.com/Omarkohla123/Lab10)  
**Live Railway URL:** [https://lab10-production-2e7b9fed.up.railway.app](https://lab10-production-2e7b9fed.up.railway.app)  
**Health Check Endpoint:** [https://lab10-production-2e7b9fed.up.railway.app/api/health](https://lab10-production-2e7b9fed.up.railway.app/api/health)  
**Courses Endpoint:** [https://lab10-production-2e7b9fed.up.railway.app/courses](https://lab10-production-2e7b9fed.up.railway.app/courses)

---

## Summary of Lab Tasks

| # | Task | Status |
|---|---|---|
| 1 | Dockerize backend and run with `docker run -p 5000:5000` | Completed |
| 2 | Add MongoDB with Docker Compose and run `docker compose up --build` | Completed |
| 3 | Read `PORT` and `MONGO_URI` from environment variables (`0.0.0.0`) | Completed |
| 4 | Deploy backend + MongoDB on Railway and generate a public domain | Completed |
| 5 | Add `/api/health` test + GitHub Actions CI workflow and enable **Wait for CI** | Completed |
| 6 | Break the test on purpose, push, confirm Railway skips the deploy, then fix it | Completed |

---

## 1. Backend Preparation & Environment Variables

The Express + MongoDB `course-api` backend from Lab 9 was refactored for containerization, testing, and cloud deployment:

- Split into **`app.js`** (Express routes and middleware, exported for tests) and **`server.js`** (MongoDB connection + `app.listen(PORT, '0.0.0.0')`).
- Added **`GET /api/health`** returning `200 { "status": "ok" }`.
- Configured **`PORT`** (defaults to `5000`) and **`MONGO_URI`** from `process.env`, with no hard-coded credentials or URLs.
- Added `.env.example` as a template and excluded `.env` and `node_modules/` via both `.gitignore` and `.dockerignore`.

---

## 2. Docker & Docker Compose

Built from `node:22-alpine` with a non-root `node` user in `Dockerfile`:

```dockerfile
ARG NODE_VERSION=22-alpine
FROM node:${NODE_VERSION}
ENV NODE_ENV=production
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 5000
CMD ["node", "server.js"]
```

Verified locally:
- `docker build -t course-api .` — built cleanly using Docker Engine `29.10.1`.
- `docker compose up -d --build` — started both `course-api-backend` (`0.0.0.0:5000->5000/tcp`) and `course-api-mongo` (`mongo:7`, `0.0.0.0:27017->27017/tcp`).
- Confirmed backend logs:
  ```text
  Connected to MongoDB
  Server running on http://0.0.0.0:5000
  ```
- Verified local endpoints:
  - `GET http://localhost:5000/api/health` → `{"status": "ok"}`
  - `GET http://localhost:5000/courses` → `[]`

---

## 3. Railway Deployment (Backend + MongoDB)

Deployed `Omarkohla123/Lab10` on Railway (project `poetic-cooperation`):

1. Connected GitHub repository `Omarkohla123/Lab10` (Railway auto-detected `Dockerfile`).
2. Added a **MongoDB** database service with persistent volume `mongodb-volume`.
3. Configured backend environment variable **`MONGO_URI=${{MongoDB.MONGO_URL}}`**.
4. Generated public domain **`lab10-production-2e7b9fed.up.railway.app`**.
5. Checked Deploy Logs after an initial HTTP 502 response and confirmed the app was listening on port `8080` (`Connected to MongoDB`, `Server running on http://0.0.0.0:8080`). Updated Public Networking target port from `5000` to `8080`.
6. Verified live endpoints:
   - `GET https://lab10-production-2e7b9fed.up.railway.app/api/health` → `200 {"status": "ok"}`
   - `GET https://lab10-production-2e7b9fed.up.railway.app/courses` → `200 []`
7. Enabled **Wait for CI** under `Lab10` → `Settings`.

### Railway Project Canvas
![Railway project canvas showing Lab10 backend and MongoDB online](screenshots/03_railway_canvas.png)

### Public Networking Domain (Port 8080)
![Railway Public Networking domain configured on port 8080](screenshots/04_railway_domain.png)

### Wait for CI Enabled
![Railway Wait for CI setting enabled](screenshots/05_railway_wait_for_ci.png)

---

## 4. Automated Testing & GitHub Actions CI/CD

Added Jest + Supertest tests in `app.test.js`:
- `GET /api/health` returns HTTP `200` and `{ status: "ok" }`
- `GET /unknown-route` returns HTTP `404` and `{ error: "Route not found" }`

Created `.github/workflows/ci.yml` triggered on every `push` and `pull_request` to `main`, running:
1. `actions/checkout@v4`
2. `actions/setup-node@v4` (Node.js 22 with npm cache)
3. `npm ci`
4. `npm test`
5. `docker build -t course-api .`

### Green ✓ Actions Run (`CI #1` — Commit `2a0e53f`)
All steps succeeded in **29s** (including `Run tests` and `Docker build check`).

![GitHub Actions green CI run list](screenshots/01_actions_green_list.png)

![GitHub Actions green CI job steps detail](screenshots/02_actions_green_detail.png)

---

## 5. Intentional Test Failure & Wait for CI Verification

To verify that broken code never reaches production:

1. Changed the `/api/health` assertion in `app.test.js` from `200` to `500`.
2. Committed and pushed commit `9530ade` (`Break health test on purpose to verify CI blocks deploy`) to `main`.
3. GitHub Actions **`CI #2`** failed (**red ✗** in **16s**) at `Run tests` (`Expected: 500`, `Received: 200`), and `Docker build check` was skipped.
4. Railway held the deploy and marked it **`SKIPPED`** with reason **`CI check suite failed`**, keeping the healthy `2a0e53f` deployment **`ACTIVE`**.
5. Restored the assertion back to `200`, verified `npm test` passes locally, and pushed the fix to `main`.

### GitHub Actions List (Red ✗ `#2` & Green ✓ `#1`)
![GitHub Actions list showing red failed run and green passing run](screenshots/06_actions_red_and_green_list.png)

### Red ✗ Failure Detail (`Run tests`)
![GitHub Actions failed test step log](screenshots/07_actions_red_detail.png)

### Railway Skipped Deployment (Blocked by Wait for CI)
![Railway Deployments showing skipped deploy due to failed CI check suite](screenshots/08_railway_skipped_deploy.png)

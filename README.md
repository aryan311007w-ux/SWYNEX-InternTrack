# InternTrack – Recruitment Portal

> **SWYNEX Full Stack Developer Internship – Task 2 (Backend API & Database)**

## 1. Project Introduction

**InternTrack** is a MERN-stack recruitment portal designed to connect job candidates and recruiters in a clean, structured workflow. Candidates can discover job openings, submit applications with resume links, and track their hiring stage, while recruiters can publish listings, review applicants, and update application statuses.

Task 2 builds on the Task 1 architecture by implementing a working MongoDB + Mongoose persistence layer, complete Jobs CRUD API with validation and centralized error handling, JWT + `bcryptjs` authentication endpoints, automated integration tests, and live API integration on the React Jobs page (with a safe mock-data fallback when MongoDB is unavailable).

---

## 2. Problem Statement

Early-career hiring often relies on disconnected job boards, email attachments, and manual spreadsheets. Candidates lack visibility into whether their application is under review or shortlisted, while recruiters struggle to track applicants per listing and prevent duplicate submissions. InternTrack centralizes these workflows around role-based permissions and clear status tracking.

---

## 3. Implemented & Planned Features

### Implemented in Task 1 & Task 2
- **MongoDB + Mongoose Connection (`server/src/config/db.js`):** Environment-driven `MONGO_URI` connection with listeners, safe startup handling, and `503` protection when disconnected.
- **Jobs Resource (`server/src/models/Job.js`, `jobController.js`, `jobRoutes.js`):** Full CRUD (`POST /api/jobs`, `GET /api/jobs` with filtering & pagination, `GET /api/jobs/:id`, `PUT`/`PATCH /api/jobs/:id`, `DELETE /api/jobs/:id`) with strict field validation (`salary >= 0`, `jobType`, `status`, `ObjectId`).
- **Authentication (`server/src/controllers/authController.js`, `authMiddleware.js`):** User registration with `bcryptjs` password hashing, JWT login (`POST /api/auth/login`), and protected profile route (`GET /api/auth/me`).
- **Centralized Error Handling:** Consistent JSON error format (`400`, `401`, `403`, `404`, `409`, `503`, `500`) without leaking stack traces in production.
- **Frontend Jobs Integration (`client/src/pages/JobsPage.jsx`):** Fetches live jobs from `GET /api/jobs` and falls back gracefully to labeled mock data when the backend/MongoDB is unavailable.
- **Automated Integration Tests (`server/tests/api.test.js`):** Verifies all 10 Jobs CRUD & validation cases, real MongoDB persistence, and auth flows.

### Scheduled for Task 3–4
- Application submission and recruiter status management APIs (`/api/jobs/:id/applications`, `/api/applications/me`, `/api/applications/:id/status` — currently `501` placeholders).
- Full frontend auth context, Login/Register submission, Create/Edit Job forms, and live Candidate/Recruiter dashboards.
- Production deployment and rate limiting.

---

## 4. Technologies Used

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router
- **Backend:** Node.js, Express.js, JavaScript
- **Database & ODM:** MongoDB, Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Testing & Docs:** Node `node:test`, `mongodb-memory-server`, Markdown, Mermaid, OpenAPI 3.0 (`docs/api-spec.yaml`)

---

## 5. Architecture Overview

InternTrack uses a three-tier client-server architecture:
1. **Client (`client/`):** React SPA communicating over REST JSON APIs (`Authorization: Bearer <token>`).
2. **Server (`server/`):** Layered Express.js REST API (`routes` -> `middleware` -> `controllers` -> `models`).
3. **Database (MongoDB):** Mongoose models (`Job`, `User`, `Application`) with schema validation and indexes.

See [docs/architecture.md](./docs/architecture.md) for Task 1 system architecture and [docs/task-2-implementation.md](./docs/task-2-implementation.md) for Task 2 implementation details.

---

## 6. Repository Structure

```text
SWYNEX-InternTrack/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/       # Navbar, JobCard, StatCard, StatusBadge, MockDataBanner
│       ├── data/             # Fallback mockData.js for previews & offline fallback
│       ├── layouts/          # MainLayout.jsx
│       ├── pages/            # Home, Jobs (API-connected), Dashboard & Auth Previews
│       ├── services/         # api.js (Backend REST client)
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── package.json
│   ├── src/
│   │   ├── config/           # env.js & db.js (MongoDB connection manager)
│   │   ├── controllers/      # healthController.js, jobController.js, authController.js
│   │   ├── middleware/       # errorHandler.js, notFound.js, requireDatabase.js, authMiddleware.js
│   │   ├── models/           # Job.js, User.js, Application.js
│   │   ├── routes/           # healthRoutes.js, jobRoutes.js, authRoutes.js, index.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       └── api.test.js       # Automated API & MongoDB integration tests
├── docs/
│   ├── architecture.md       # Complete Task 1 architecture & Mermaid diagrams
│   ├── api-spec.yaml         # OpenAPI 3.0.3 REST specification
│   ├── task-2-implementation.md  # Task 2 backend & DB documentation
│   ├── submission-checklist.md
│   └── video-explanation-script.md
├── .env.example
├── .gitignore
└── README.md
```

---

## 7. Getting Started

### Prerequisites
- **Node.js** v18+ (tested on Node.js v24)
- **npm** v9+
- **MongoDB** (local `mongod` or MongoDB Atlas connection string)
- **Git**

---

## 8. Installation Instructions

```bash
git clone https://github.com/aryan311007w-ux/SWYNEX-InternTrack.git
cd SWYNEX-InternTrack

cd server
npm install

cd ../client
npm install
```

---

## 9. Environment Setup

Copy `.env.example` to `server/.env` and update values for your local or Atlas MongoDB instance:

```bash
cp .env.example server/.env
```

Key environment variables:
- `PORT` — Express API port (default: `5000`)
- `MONGO_URI` — MongoDB connection string (`mongodb://127.0.0.1:27017/interntrack` or Atlas URI)
- `JWT_SECRET` — Secret key for signing JWTs
- `JWT_EXPIRES_IN` — Token lifetime (default: `7d`)
- `CLIENT_URL` — Allowed CORS origin for the React frontend (default: `http://localhost:5173`)
- `VITE_API_BASE_URL` — Backend API base URL for Vite client (`http://localhost:5000/api`)

---

## 10. Commands to Run Frontend, Backend & Tests

### Run Backend API (`server/`)
```bash
cd server
npm run dev       # Development mode with auto-reload
# or
npm start         # Standard startup
```
Verify health endpoint: `http://localhost:5000/api/health`

### Run Backend Integration Tests (`server/`)
```bash
cd server
npm test
```

### Run Frontend App (`client/`)
```bash
cd client
npm run dev       # Starts Vite dev server at http://localhost:5173
```

### Build Frontend for Production (`client/`)
```bash
cd client
npm run build
```

---

## 11. API Documentation Reference

- **Task 2 Implementation Guide:** [docs/task-2-implementation.md](./docs/task-2-implementation.md)
- **Architecture & Design:** [docs/architecture.md](./docs/architecture.md)
- **OpenAPI 3.0 Specification:** [docs/api-spec.yaml](./docs/api-spec.yaml)

Implemented Endpoints:
- `GET /api/health`
- `POST /api/jobs`, `GET /api/jobs`, `GET /api/jobs/:id`, `PUT /api/jobs/:id`, `PATCH /api/jobs/:id`, `DELETE /api/jobs/:id`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`

Planned for Task 3 (`501 NOT_IMPLEMENTED` placeholders):
- `POST /api/jobs/:id/applications`, `GET /api/applications/me`, `GET /api/jobs/:id/applications`, `PATCH /api/applications/:id/status`

---

## 12. Project Development Roadmap

- **Task 1 (Completed):** System architecture, database schema, OpenAPI 3.0 spec, starter Express server, starter React + Vite UI.
- **Task 2 (Completed):** MongoDB connection, `Job` model & CRUD API, centralized validation/error handling, JWT + `bcryptjs` authentication, `JobsPage` API integration with mock fallback, automated DB integration tests.
- **Task 3 (Next):** Full frontend auth flow, job creation/editing UI, candidate application & recruiter applicant management workflows.
- **Task 4:** End-to-end testing, security hardening, cloud deployment, and final release documentation.

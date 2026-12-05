# InternTrack – Recruitment Portal

> **SWYNEX Full Stack Developer Internship – Task 1 (Project Architecture & Starter Repository)**

## 1. Project Introduction

**InternTrack** is a MERN-stack recruitment portal designed to connect job candidates and recruiters in a clean, structured workflow. Candidates can discover job openings, submit applications with resume links, and track their hiring stage, while recruiters can publish listings, review applicants, and update application statuses.

Task 1 delivers the complete system architecture, database schema design, OpenAPI 3.0 specification, and a working starter codebase for both the React + Vite frontend (`client/`) and Express.js backend (`server/`).

---

## 2. Problem Statement

Early-career hiring often relies on disconnected job boards, email attachments, and manual spreadsheets. Candidates lack visibility into whether their application is under review or shortlisted, while recruiters struggle to track applicants per listing and prevent duplicate submissions. InternTrack centralizes these workflows around role-based permissions and clear status tracking.

---

## 3. Planned Features

### Candidate Capabilities (Task 2–3)
- Register and log in with JWT authentication (`role: "candidate"`).
- Browse and filter active job openings by keyword, location, and skill.
- View detailed job descriptions and submit applications (`resumeUrl` + `coverNote`).
- Duplicate-application prevention (one application per candidate per job).
- Track real-time application statuses (`Applied`, `Under Review`, `Shortlisted`, `Rejected`).

### Recruiter Capabilities (Task 2–3)
- Register and log in (`role: "recruiter"`).
- Create, edit, toggle active state, and delete owned job listings.
- View all applicants who applied to a specific job.
- Update candidate application statuses across hiring stages.

### Available in Task 1 Starter
- Express.js server skeleton with live `GET /api/health` endpoint and structured error handling.
- Mongoose schema blueprints (`User`, `Job`, `Application`) with validation and indexes.
- React + Vite + Tailwind CSS starter UI with responsive navigation, landing page, mock job cards, and candidate/recruiter dashboard previews.

---

## 4. Technologies Used

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router
- **Backend:** Node.js, Express.js, JavaScript
- **Database & ODM:** MongoDB, Mongoose
- **Authentication (Planned Task 2):** JSON Web Tokens (`jsonwebtoken`), `bcrypt`
- **Documentation:** Markdown, Mermaid, OpenAPI 3.0 (`docs/api-spec.yaml`)

---

## 5. Architecture Overview

InternTrack uses a three-tier client-server architecture:
1. **Client (`client/`):** React SPA communicating over REST JSON APIs (`Authorization: Bearer <token>`).
2. **Server (`server/`):** Layered Express.js REST API (`routes` -> `middleware` -> `controllers` -> `models`).
3. **Database (MongoDB):** Three relational collections (`users`, `jobs`, `applications`) enforced by Mongoose schemas and compound unique indexes.

See [docs/architecture.md](./docs/architecture.md) for full architecture details and Mermaid diagrams.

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
│       ├── data/             # Task 1 static mockData.js
│       ├── layouts/          # MainLayout.jsx
│       ├── pages/            # Home, Jobs, Candidate/Recruiter Previews, Auth Previews
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── package.json
│   └── src/
│       ├── config/           # Environment loader (env.js) & MongoDB helper (db.js)
│       ├── controllers/      # healthController.js
│       ├── middleware/       # errorHandler.js, notFound.js, authPlaceholder.js
│       ├── models/           # User.js, Job.js, Application.js
│       ├── routes/           # healthRoutes.js, index.js
│       ├── app.js
│       └── server.js
├── docs/
│   ├── architecture.md       # Complete 25-section architecture & Mermaid diagrams
│   ├── api-spec.yaml         # OpenAPI 3.0.3 REST specification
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
- **Git**

---

## 8. Installation Instructions

Clone the repository and install dependencies for both `server` and `client`:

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

Copy `.env.example` to `.env` inside `server/` (and optionally set `VITE_API_BASE_URL` in `client/.env`):

```bash
cp .env.example server/.env
```

Key environment variables:
- `PORT` — Express API port (default: `5000`)
- `MONGODB_URI` — MongoDB connection string (used in Task 2)
- `JWT_SECRET` — Secret key for signing JWTs (used in Task 2)
- `JWT_EXPIRES_IN` — Token lifetime (default: `7d`)
- `CLIENT_URL` — Allowed CORS origin for the React frontend (default: `http://localhost:5173`)
- `VITE_API_BASE_URL` — Backend API base URL for Vite client (`http://localhost:5000/api`)

---

## 10. Commands to Run Frontend and Backend

### Run Backend API (`server/`)
```bash
cd server
npm run dev       # Development mode with auto-reload
# or
npm start         # Standard startup
```
Verify health endpoint: `http://localhost:5000/api/health`

### Run Frontend App (`client/`)
```bash
cd client
npm run dev       # Starts Vite dev server at http://localhost:5173
```

### Build Frontend for Production
```bash
cd client
npm run build
```

---

## 11. API Documentation Reference

- **Architecture & Endpoint Guide:** [docs/architecture.md](./docs/architecture.md) (Section 19)
- **OpenAPI 3.0 Specification:** [docs/api-spec.yaml](./docs/api-spec.yaml)

Active in Task 1:
- `GET /api/health` — Returns service health status, uptime, and environment.

Specified for Task 2:
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/jobs`, `GET /api/jobs/:id`, `POST /api/jobs`, `PATCH /api/jobs/:id`, `DELETE /api/jobs/:id`
- `POST /api/jobs/:id/applications`, `GET /api/applications/me`, `GET /api/jobs/:id/applications`, `PATCH /api/applications/:id/status`

---

## 12. Project Development Roadmap

- **Task 1 (Completed):** System architecture, database schema, OpenAPI 3.0 spec, starter Express server, starter React + Vite UI with mock previews.
- **Task 2 (Next):** MongoDB connection, JWT + `bcrypt` authentication, job CRUD with pagination/filtering, duplicate-safe applications, and recruiter status updates.
- **Task 3:** Frontend API integration, protected routes, live job details/application flow, and recruiter applicant management screens.
- **Task 4:** End-to-end testing, security hardening, cloud deployment, and final release documentation.

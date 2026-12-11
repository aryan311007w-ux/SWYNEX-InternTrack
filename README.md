# InternTrack – Recruitment Portal

> **SWYNEX Full Stack Developer Internship – Task 3 (Frontend Integration)**

## 1. Project Introduction

**InternTrack** is a MERN-stack recruitment portal designed to connect job candidates and recruiters in a clean, structured workflow. Candidates can register, log in, browse and filter live job openings, and view full job details, while recruiters can create, edit, toggle, and delete job listings through an authenticated dashboard.

---

## 2. Problem Statement

Early-career hiring often relies on disconnected job boards, email attachments, and manual spreadsheets. Candidates lack visibility into job requirements and status, while recruiters struggle to manage listings cleanly. InternTrack centralizes these workflows around a REST API, MongoDB persistence, and a responsive React interface.

---

## 3. Implemented & Planned Features

### Implemented (Tasks 1–3)
- **Authentication UI & JWT Session (`client/src/context/AuthContext.jsx`):** Functional `/register` and `/login` pages, persistent JWT session via `GET /api/auth/me`, `ProtectedRoute` guards, and logout.
- **Candidate Job Experience (`JobsPage.jsx`, `JobDetailsPage.jsx`):** Live job browsing from `GET /api/jobs` with search, location, job type, status filters, pagination, and full job details (`GET /api/jobs/:id`).
- **Recruiter Management Dashboard (`RecruiterDashboardPage.jsx`):** Live Total/Open/Closed metrics, Create Job (`POST /api/jobs`), Edit Job (`PUT /api/jobs/:id`), Status Toggle (`PATCH /api/jobs/:id`), and Delete Job with confirmation (`DELETE /api/jobs/:id`).
- **Polished UI States:** Skeleton loaders, spinners, disabled submit buttons during requests, structured error alerts with retry, empty states, and explicit mock-data banners whenever offline demo fallback is used.
- **Backend API & MongoDB (`server/`):** Express.js REST API, Mongoose `Job` & `User` models, `bcryptjs` + JWT auth, centralized error handling, and automated `node:test` suites for both backend and frontend services.

### Scheduled for Task 4 / Next Phase
- Candidate application submission and recruiter applicant status management APIs (`/api/jobs/:id/applications`, `/api/applications/me`, `/api/applications/:id/status` — currently `501 NOT_IMPLEMENTED`).
- Strict recruiter-only RBAC enforcement on job mutations and production cloud deployment.

---

## 4. Technologies Used

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router
- **Backend:** Node.js, Express.js, JavaScript
- **Database & ODM:** MongoDB, Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Testing & Docs:** Node `node:test`, `mongodb-memory-server`, Markdown, Mermaid, OpenAPI 3.0 (`docs/api-spec.yaml`)

---

## 5. Repository Structure

```text
SWYNEX-InternTrack/
├── client/
│   ├── .env.example          # VITE_API_URL=http://localhost:5000/api
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tests/
│   │   └── services.test.js  # Frontend API/auth/job service tests
│   └── src/
│       ├── components/       # Navbar, ProtectedRoute, JobCard, JobForm, ConfirmModal, SkeletonLoader, ErrorMessage, EmptyState
│       ├── context/          # AuthContext.jsx
│       ├── data/             # Explicitly labeled fallback mockData.js
│       ├── layouts/          # MainLayout.jsx
│       ├── pages/            # Home, Jobs, JobDetails, Login, Register, CandidateDashboard, RecruiterDashboard, NotFound
│       ├── services/         # api.js, authService.js, jobService.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── package.json
│   ├── src/
│   │   ├── config/           # env.js & db.js
│   │   ├── controllers/      # healthController.js, jobController.js, authController.js
│   │   ├── middleware/       # errorHandler.js, notFound.js, requireDatabase.js, authMiddleware.js
│   │   ├── models/           # Job.js, User.js, Application.js
│   │   ├── routes/           # healthRoutes.js, jobRoutes.js, authRoutes.js, index.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       └── api.test.js       # Backend API & MongoDB integration tests
├── docs/
│   ├── architecture.md
│   ├── api-spec.yaml
│   ├── task-2-implementation.md
│   ├── task-3-frontend-integration.md
│   ├── submission-checklist.md
│   └── video-explanation-script.md
├── .env.example
├── .gitignore
└── README.md
```

---

## 6. Installation & Environment Setup

```bash
git clone https://github.com/aryan311007w-ux/SWYNEX-InternTrack.git
cd SWYNEX-InternTrack

cd server && npm install
cd ../client && npm install
```

Configure environment files (never commit `.env`):
```bash
cp .env.example server/.env
cp client/.env.example client/.env
```

---

## 7. Running Frontend, Backend & Tests

```bash
# Backend API (http://localhost:5000)
cd server
npm run dev

# Frontend App (http://localhost:5173)
cd client
npm run dev

# Run Tests & Build
cd server && npm test
cd client && npm test && npm run build
```

---

## 8. Documentation References

- **Task 1 Architecture:** [docs/architecture.md](./docs/architecture.md)
- **Task 2 Backend & Database:** [docs/task-2-implementation.md](./docs/task-2-implementation.md)
- **Task 3 Frontend Integration:** [docs/task-3-frontend-integration.md](./docs/task-3-frontend-integration.md)
- **OpenAPI 3.0 Spec:** [docs/api-spec.yaml](./docs/api-spec.yaml)

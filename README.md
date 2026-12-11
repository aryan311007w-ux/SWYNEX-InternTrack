# InternTrack – Recruitment Portal

> **SWYNEX Full Stack Developer Internship – Task 4 (Complete Full-Stack Application)**

## 1. Project Name & Overview

**InternTrack – Recruitment Portal** is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application connecting job candidates and recruiters through role-based workflows, duplicate-safe applications, and real-time hiring status tracking.

---

## 2. Problem Statement & Purpose

Early-career hiring often relies on disconnected job boards, email attachments, and manual spreadsheets. Candidates lack visibility into their application status, while recruiters struggle to track applicants per listing and prevent duplicate submissions. InternTrack centralizes job discovery, structured applications, and applicant tracking in one secure portal.

---

## 3. Features

### For Candidates
- Register (`role: "candidate"`) and log in with JWT authentication.
- Browse jobs, search by title/company/keywords, and filter by location, job type, and status with pagination.
- View complete job details and submit applications (`resumeUrl` + `coverLetter`).
- Automatic duplicate-application prevention (`409 Conflict` if already applied).
- View submitted applications and track statuses (`Pending`, `Reviewed`, `Shortlisted`, `Rejected`, `Accepted`, `Withdrawn`).
- Withdraw pending/active applications with confirmation.

### For Recruiters
- Register securely with an invite code (`RECRUITER_INVITE_CODE`) and log in to the Recruiter Dashboard.
- Create, edit, open/close, and delete their own job listings (ownership enforced on backend).
- View dashboard statistics (Total Jobs, Open Jobs, Closed Jobs, Total Applications).
- View all applicants for each owned job and update candidate statuses (`Pending`, `Reviewed`, `Shortlisted`, `Rejected`, `Accepted`).

---

## 4. Technology Stack

- **Frontend:** React 19, Vite 6, JavaScript, Tailwind CSS v4, React Router v7
- **Backend:** Node.js, Express.js, JavaScript
- **Database & ODM:** MongoDB, Mongoose
- **Authentication & Security:** `jsonwebtoken` (JWT), `bcryptjs`, CORS origin allowlist, security headers
- **Testing & Documentation:** Node `node:test`, `mongodb-memory-server`, OpenAPI 3.0.3 (`docs/api-spec.yaml`), Mermaid diagrams (`docs/architecture.md`)

---

## 5. Architecture Overview

InternTrack uses a three-tier client-server architecture:
1. **Frontend (`client/`):** React SPA using a centralized `apiRequest()` client (`client/src/services/api.js`) with JWT injection, timeout/cancellation, and `AuthContext` session hydration.
2. **Backend (`server/`):** Layered Express REST API (`routes -> middleware -> controllers -> models`) enforcing authentication (`protect`), role checks (`authorizeRole`), and resource ownership (`job.createdBy`, `application.candidateId`).
3. **Database (MongoDB):** `users`, `jobs`, and `applications` collections with Mongoose validation and compound unique indexes.

---

## 6. Folder Structure

```text
SWYNEX-InternTrack/
├── client/
│   ├── .env.example
│   ├── vercel.json                # SPA rewrite rules for Vercel
│   ├── package.json
│   ├── vite.config.js
│   ├── tests/
│   │   └── services.test.js       # Frontend API/auth/job/application service tests
│   └── src/
│       ├── components/            # Navbar, ProtectedRoute, JobCard, JobForm, ConfirmModal, SkeletonLoader, ErrorMessage, EmptyState, StatCard, StatusBadge
│       ├── context/               # AuthContext.jsx
│       ├── data/                  # Explicitly labeled demo fallback mockData.js
│       ├── layouts/               # MainLayout.jsx
│       ├── pages/                 # Home, Jobs, JobDetails, Login, Register, CandidateDashboard, MyApplications, RecruiterDashboard, CreateJob, EditJob, JobApplications, NotFound
│       ├── services/              # api.js, authService.js, jobService.js, applicationService.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── package.json
│   ├── src/
│   │   ├── config/                # env.js, db.js
│   │   ├── controllers/           # healthController.js, authController.js, jobController.js, applicationController.js
│   │   ├── middleware/            # authMiddleware.js, requireDatabase.js, errorHandler.js, notFound.js
│   │   ├── models/                # User.js, Job.js, Application.js
│   │   ├── routes/                # index.js, healthRoutes.js, authRoutes.js, jobRoutes.js, applicationRoutes.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       └── api.test.js            # Full-stack API & MongoDB integration tests
├── docs/
│   ├── architecture.md
│   ├── api-spec.yaml
│   ├── task-2-implementation.md
│   ├── task-3-frontend-integration.md
│   └── screenshots/               # Application screenshot instructions / assets
├── render.yaml                    # Render Web Service deployment blueprint
├── .env.example
├── .gitignore
└── README.md
```

---

## 7. Database Models

- **User (`server/src/models/User.js`):** `name`, `email` (unique), `passwordHash` (`select: false`), `role` (`candidate | recruiter`), `timestamps`.
- **Job (`server/src/models/Job.js`):** `title`, `company`, `location`, `description`, `salary` (`min: 0`), `jobType` (`Full-time | Part-time | Internship`), `requirements` (`[String]`), `status` (`Open | Closed`), `createdBy` (`ref: User`), `timestamps`.
- **Application (`server/src/models/Application.js`):** `jobId` (`ref: Job`), `candidateId` (`ref: User`), `resumeUrl` (`http/https` validated), `coverLetter`, `status` (`Pending | Reviewed | Shortlisted | Rejected | Accepted | Withdrawn`), `timestamps`, with compound unique index `{ jobId: 1, candidateId: 1 }` preventing duplicate applications.

---

## 8. API Endpoints

Full OpenAPI 3.0.3 specification: [docs/api-spec.yaml](./docs/api-spec.yaml)

| Group | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| **System** | `GET /api/health` | Public | API & MongoDB health check |
| **Auth** | `POST /api/auth/register` | Public | Register candidate (or recruiter with `inviteCode`) |
| **Auth** | `POST /api/auth/login` | Public | Authenticate and receive JWT |
| **Auth** | `GET /api/auth/me` | Authenticated | Get current user profile |
| **Jobs** | `GET /api/jobs` | Public | List/search/filter/paginate jobs |
| **Jobs** | `GET /api/jobs/:id` | Public | Get job details |
| **Jobs** | `GET /api/jobs/my` | Recruiter | List own jobs + application counts |
| **Jobs** | `POST /api/jobs` | Recruiter | Create job listing |
| **Jobs** | `PUT` / `PATCH /api/jobs/:id` | Recruiter (Owner) | Update own job listing |
| **Jobs** | `DELETE /api/jobs/:id` | Recruiter (Owner) | Delete own job & cascade applications |
| **Applications** | `POST /api/applications` | Candidate | Submit application (blocks duplicates) |
| **Applications** | `GET /api/applications/my` | Candidate | List own applications |
| **Applications** | `GET /api/applications/:id` | Owner Candidate / Job Recruiter | View single application |
| **Applications** | `PATCH /api/applications/:id/withdraw` | Owner Candidate | Withdraw application |
| **Applications** | `GET /api/jobs/:jobId/applications` | Owner Recruiter | View applicants for owned job |
| **Applications** | `PATCH /api/applications/:id/status` | Owner Recruiter | Update application status |

---

## 9. Authentication & Authorization

- Passwords are hashed using `bcryptjs` (10 salt rounds) and never returned in API responses (`select: false`).
- Login/registration issues signed JWTs (`JWT_SECRET`, `JWT_EXPIRES_IN`).
- Public registration defaults to `candidate`; creating a `recruiter` account via `/api/auth/register` requires matching `RECRUITER_INVITE_CODE` (preventing unrestricted privilege escalation).
- Backend middleware (`protect`, `authorizeRole`) and controller ownership checks (`job.createdBy.equals(req.user._id)`, `application.candidateId.equals(req.user._id)`) enforce permissions on every protected route.

---

## 10. Local Installation Instructions

```bash
git clone https://github.com/aryan311007w-ux/SWYNEX-InternTrack.git
cd SWYNEX-InternTrack

cd server && npm install
cd ../client && npm install
```

---

## 11. Environment Variable Setup

Copy `.env.example` to `server/.env` and `client/.env.example` to `client/.env` (never commit `.env` files):

**`server/.env`:**
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/interntrack
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
RECRUITER_INVITE_CODE=replace_with_recruiter_invite_code
CLIENT_URL=http://localhost:5173
```

**`client/.env`:**
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 12. Running Frontend & Backend

```bash
# Terminal 1 – Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 – Frontend Vite App (http://localhost:5173)
cd client
npm run dev
```

---

## 13. Running Tests

```bash
# Backend API & MongoDB integration tests (13 tests via mongodb-memory-server)
cd server
npm test

# Frontend service unit tests (5 tests)
cd client
npm test
```

---

## 14. Production Build Instructions

```bash
cd client
npm run build
# Output generated in client/dist/
```

---

## 15. Deployment Instructions (MongoDB Atlas + Render + Vercel)

1. **Database (MongoDB Atlas):**
   - Create a free M0 cluster, add a database user, allow network access (`0.0.0.0/0` for Render free tier), and copy the `MONGO_URI` connection string.
2. **Backend (Render):**
   - Connect `aryan311007w-ux/SWYNEX-InternTrack` on Render using the included [render.yaml](./render.yaml) (rootDir: `server`, build: `npm install`, start: `npm start`, health check: `/api/health`).
   - Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `RECRUITER_INVITE_CODE`, and `CLIENT_URL` (your Vercel URL).
3. **Frontend (Vercel):**
   - Import the same GitHub repository in Vercel with Root Directory set to `client`, Build Command `npm run build`, Output Directory `dist` ([client/vercel.json](./client/vercel.json) handles SPA route rewrites).
   - Set `VITE_API_URL=https://<your-render-service>.onrender.com/api` and redeploy.

---

## 16. Screenshots

See [docs/screenshots/README.md](./docs/screenshots/README.md) for the screenshot checklist and capture instructions (automated browser capture was unavailable in the build environment).

---

## 17. Live Deployment Status

- **Live Frontend URL:** _Not yet deployed — awaiting Vercel + Render + MongoDB Atlas account connection (deployment configs `client/vercel.json` and `render.yaml` are ready)._
- **Live Backend Health URL:** _Not yet deployed — `/api/health` is ready for Render deployment._

---

## 18. GitHub Repository URL

- **https://github.com/aryan311007w-ux/SWYNEX-InternTrack**

---

## 19. Known Limitations

- Cloud hosting (MongoDB Atlas, Render, Vercel) requires user account authentication and environment secrets, so live cloud URLs are not yet provisioned.
- Interactive browser E2E verification and PNG screenshot capture could not run automatically because Chrome DevTools remote debugging (`DevToolsActivePort`) was not active on the host.

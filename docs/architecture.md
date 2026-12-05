# InternTrack – Recruitment Portal: System Architecture Document

**Project:** InternTrack – Recruitment Portal  
**Repository:** `SWYNEX-InternTrack`  
**Program:** SWYNEX Full Stack Developer Internship — Task 1 (Project Architecture)  
**Version:** 1.0  
**Status:** Architecture & Starter Blueprint (Task 1)

---

## 1. Project Title and Introduction

**InternTrack – Recruitment Portal** is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application designed to connect job candidates with recruiters through a structured, transparent hiring workflow.

Candidates can register, browse active job opportunities, review detailed job descriptions, submit applications with a resume URL and cover note, and track their application status over time. Recruiters can register, publish and manage job listings, review incoming applicants for their postings, and update application statuses across clear hiring stages.

This document defines the architecture, data models, REST API contract, frontend structure, security boundaries, and phased implementation plan across Tasks 1–4 of the SWYNEX Full Stack Developer Internship.

---

## 2. Problem Statement

Entry-level candidates, interns, and small-to-midsize recruiting teams often rely on fragmented workflows—unstructured job posts, email attachments, and manual spreadsheets—to manage applications. This leads to three recurring problems:

1. **Lack of status visibility for candidates:** Applicants rarely know whether their submission was received, is under review, has been shortlisted, or was declined.
2. **Disorganized applicant tracking for recruiters:** Hiring managers lack a centralized view linking each job listing to its applicants, their resume links, and their current stage.
3. **Duplicate and inconsistent submissions:** Without validation and uniqueness constraints, candidates may accidentally apply multiple times to the same role or submit incomplete application data.

InternTrack solves these issues by providing a focused, role-based recruitment portal with standardized job listings, single-submission enforcement per candidate-job pair, and explicit application status tracking.

---

## 3. Project Objectives

- Build a clean, role-based web portal supporting two core personas: **Candidates** and **Recruiters**.
- Implement secure stateless authentication using JSON Web Tokens (JWT) and `bcrypt` password hashing.
- Model users, job listings, and applications cleanly in MongoDB with Mongoose validation and indexes.
- Prevent duplicate applications from the same candidate for the same job at both the database and API layers.
- Expose a consistent, well-documented RESTful API with pagination, filtering, and uniform error responses.
- Deliver a responsive, SaaS-grade React + Tailwind CSS user interface separated by public, candidate, and recruiter workflows.
- Maintain clear separation of concerns and modular code across `client/` and `server/` to support incremental delivery in Tasks 2, 3, and 4.

---

## 4. Proposed Solution

InternTrack adopts a decoupled **client-server architecture**:

- **Frontend (`client/`):** A React single-page application (SPA) built with Vite, Tailwind CSS, and React Router. In Task 1, it provides the responsive layout, navigation, landing page, mock job cards, and candidate/recruiter dashboard previews. In Task 3, it integrates directly with the REST API.
- **Backend (`server/`):** A Node.js and Express.js REST API following a layered structure (Routes -> Middleware -> Controllers -> Mongoose Models). In Task 1, it provides the modular skeleton, environment configuration, error-handling middleware, Mongoose schema blueprints, and a live `GET /api/health` endpoint. Full authentication, persistence, and CRUD endpoints will be completed in Task 2.
- **Database (MongoDB):** Stores `users`, `jobs`, and `applications` collections with relational references (`ObjectId`), timestamps, and indexes optimized for filtered job searches and duplicate-application prevention.

---

## 5. Target Users

| User Group | Description | Primary Goal |
| :--- | :--- | :--- |
| **Candidates** | Students, recent graduates, and job seekers looking for internships or entry-level roles. | Discover relevant openings, apply quickly, and track real-time application status. |
| **Recruiters** | Hiring managers, talent acquisition specialists, and startup founders managing open roles. | Publish job descriptions, manage active/inactive listings, review applicants, and update hiring stages. |

---

## 6. User Roles and Permissions

InternTrack enforces strict Role-Based Access Control (RBAC) using the `role` field (`candidate` or `recruiter`) embedded in the authenticated user's JWT payload and database record.

| Capability / Resource | Public (Unauthenticated) | Candidate (`role: "candidate"`) | Recruiter (`role: "recruiter"`) |
| :--- | :---: | :---: | :---: |
| Register & Log In | Yes | Yes | Yes |
| View Own Profile (`/api/auth/me`) | No | Yes | Yes |
| Browse & Filter Job Listings | Yes | Yes | Yes |
| View Single Job Details | Yes | Yes | Yes |
| Create Job Listing | No | No | Yes |
| Edit / Delete Job Listing | No | No | Owner Only (`createdBy === userId`) |
| Apply to an Active Job | No | Yes | No |
| View Own Application History | No | Yes | No |
| View Applicants for a Job | No | No | Job Owner Only (`createdBy === userId`) |
| Update Application Status | No | No | Job Owner Only (`job.createdBy === userId`) |

---

## 7. Functional Requirements

### Authentication & Account Management
- **FR-01:** Users must be able to register with `name`, `email`, `password`, and `role` (`candidate` or `recruiter`).
- **FR-02:** Registered users must be able to log in with `email` and `password` and receive a signed JWT.
- **FR-03:** Authenticated users must be able to retrieve their own profile via `GET /api/auth/me` without exposing `passwordHash`.

### Job Listings Management
- **FR-04:** Any user (including unauthenticated visitors) must be able to browse job listings with pagination and filtering by keyword, location, skill, and active status.
- **FR-05:** Any user must be able to view full details for a single job listing.
- **FR-06:** Authenticated recruiters must be able to create new job listings.
- **FR-07:** Recruiters must be able to update or delete (or deactivate) only the job listings they created.

### Applications & Hiring Pipeline
- **FR-08:** Authenticated candidates must be able to apply to an active job by providing a `resumeUrl` and optional `coverNote`.
- **FR-09:** The system must reject duplicate applications from the same candidate to the same job (`409 Conflict`).
- **FR-10:** Authenticated candidates must be able to view all their submitted applications along with current status and job metadata.
- **FR-11:** Recruiters must be able to view all applications submitted to jobs they own.
- **FR-12:** Recruiters must be able to update an application's `status` to one of: `Applied`, `Under Review`, `Shortlisted`, or `Rejected`.

---

## 8. Non-Functional Requirements

- **NFR-01 (Security):** Passwords must be hashed with `bcrypt` (minimum 10 salt rounds) before storage; JWT secrets and database URIs must reside exclusively in environment variables.
- **NFR-02 (Performance):** Job listing queries must support pagination (`page`, `limit`) and database indexes to keep API response times under 200 ms for typical datasets.
- **NFR-03 (Maintainability):** Codebase must use modular JavaScript (ES Modules or consistent CommonJS), clean separation between routes, controllers, middleware, and models, and zero TypeScript complexity.
- **NFR-04 (Usability & Responsiveness):** All frontend pages must render cleanly across mobile (360px+), tablet (768px+), and desktop (1280px+) viewports.
- **NFR-05 (Reliability & Consistency):** All API errors must follow a standardized JSON error structure with appropriate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `500`).
- **NFR-06 (Observability):** The server must expose a lightweight `GET /api/health` endpoint reporting service status and uptime.

---

## 9. Main Features

1. **Role-Aware Authentication:** Unified registration and login with role selection (`candidate` / `recruiter`) and protected routes.
2. **Searchable Job Board:** Paginated job feed with search by title/company, location filter, and skill tag filter.
3. **One-Click Application Flow:** Validated submission form accepting a resume URL and cover note, guarded against duplicate submissions.
4. **Candidate Tracking Dashboard:** Centralized view of total applications, status breakdown, and chronological application history.
5. **Recruiter Management Console:** Dashboard for creating/editing jobs, toggling `isActive` state, reviewing applicant details, and updating candidate statuses.

---

## 10. Complete Candidate Workflow

1. Candidate visits the **Home Page** or **Jobs Listing** page and browses open roles.
2. Candidate registers a new account with `role: "candidate"` (or logs into an existing account) and receives a JWT.
3. Candidate opens a specific **Job Details** page to review description, required skills, company, and location.
4. Candidate fills in the application form (`resumeUrl` and optional `coverNote`) and submits `POST /api/jobs/:id/applications`.
5. Backend verifies the JWT, confirms `role === "candidate"`, verifies the job exists and `isActive === true`, and checks that `(jobId, candidateId)` does not already exist.
6. Application is saved with initial status `Applied`.
7. Candidate navigates to **Candidate Dashboard** or **My Applications** (`GET /api/applications/me`) to track progress as the recruiter moves the status through `Under Review`, `Shortlisted`, or `Rejected`.

### Candidate Application Workflow Diagram

```mermaid
flowchart TD
    A["Visitor opens InternTrack"] --> B{"Has Candidate Account?"}
    B -- No --> C["Register (role = candidate)"]
    B -- Yes --> D["Login with Email and Password"]
    C --> E["Receive JWT Token"]
    D --> E
    E --> F["Browse and Filter Jobs (GET /api/jobs)"]
    F --> G["Open Job Details (GET /api/jobs/:id)"]
    G --> H{"Job isActive?"}
    H -- No --> I["Application Disabled"]
    H -- Yes --> J["Submit Resume URL & Cover Note"]
    J --> K{"Already Applied to Job?"}
    K -- Yes --> L["409 Conflict: Duplicate Application Prevented"]
    K -- No --> M["Create Application (status = Applied)"]
    M --> N["Track Status in My Applications (GET /api/applications/me)"]
```

---

## 11. Complete Recruiter Workflow

1. Recruiter registers with `role: "recruiter"` (or logs in) and receives a JWT.
2. Recruiter opens the **Recruiter Dashboard** to review existing listings and applicant counts.
3. Recruiter navigates to **Create / Edit Job** and submits `POST /api/jobs` with `title`, `company`, `location`, `description`, and `skills`.
4. Recruiter can later edit listing details or deactivate/reactivate a job via `PATCH /api/jobs/:id`, or remove it via `DELETE /api/jobs/:id`.
5. Recruiter opens **Applicants Management** for a specific job (`GET /api/jobs/:id/applications`), where backend verifies `job.createdBy === req.user.id`.
6. Recruiter inspects each candidate's name, email, `resumeUrl`, `coverNote`, and submission timestamp.
7. Recruiter updates the applicant's hiring stage (`PATCH /api/applications/:id/status`) to `Under Review`, `Shortlisted`, or `Rejected`.

### Recruiter Workflow Diagram

```mermaid
flowchart TD
    A["Recruiter Logs In or Registers (role = recruiter)"] --> B["Receive JWT Token"]
    B --> C["Open Recruiter Dashboard"]
    C --> D["Create Job Listing (POST /api/jobs)"]
    C --> E["Edit or Toggle Job Status (PATCH /api/jobs/:id)"]
    C --> F["Delete Job Listing (DELETE /api/jobs/:id)"]
    D --> G["Job Published (isActive = true)"]
    G --> H["View Job Applicants (GET /api/jobs/:id/applications)"]
    H --> I{"Is Recruiter the Job Owner?"}
    I -- No --> J["403 Forbidden"]
    I -- Yes --> K["Review Resume URL & Cover Note"]
    K --> L["Update Application Status (PATCH /api/applications/:id/status)"]
    L --> M["Status Updated: Under Review / Shortlisted / Rejected"]
```

---

## 12. Technology Stack and Reasons for Choosing It

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend Library** | React (JavaScript) | Component-driven UI architecture, rich ecosystem, and clean state management without TypeScript build overhead. |
| **Build Tool** | Vite | Fast dev server startup, instant Hot Module Replacement (HMR), and minimal configuration. |
| **Styling** | Tailwind CSS | Utility-first styling enables rapid, consistent SaaS layout, spacing, and responsive breakpoints. |
| **Routing** | React Router | Standard declarative client-side routing for public, candidate, and recruiter views. |
| **Backend Runtime** | Node.js | Unified JavaScript language across frontend and backend, non-blocking I/O for JSON APIs. |
| **Web Framework** | Express.js | Lightweight, unopinionated HTTP framework ideal for modular REST routes and middleware pipelines. |
| **Database** | MongoDB | Flexible document storage aligned naturally with JSON payloads and array fields such as `skills`. |
| **ODM** | Mongoose | Schema enforcement, built-in field validation, compound unique indexes, and population of references. |
| **Authentication** | JWT (`jsonwebtoken`) + `bcrypt` | Stateless token-based authentication suited to SPAs, paired with industry-standard salted password hashing. |

---

## 13. High-Level System Architecture

InternTrack follows a three-tier web architecture separating presentation (React SPA), application logic (Express REST API), and persistence (MongoDB). All client-server communication occurs over HTTPS/HTTP using JSON payloads with `Authorization: Bearer <token>` headers for protected routes.

### Overall System Architecture Diagram

```mermaid
flowchart LR
    subgraph Client ["Client Tier (React + Vite + Tailwind CSS)"]
        UI["Pages & Components"]
        Router["React Router"]
        AuthCtx["Auth State & HTTP Client"]
        UI --> Router --> AuthCtx
    end

    subgraph Server ["Application Tier (Node.js + Express.js)"]
        Routes["Express Routes (/api/*)"]
        AuthMW["JWT Auth & Role Middleware"]
        Ctrl["Controllers & Validation"]
        ErrMW["Central Error Handler"]
        Routes --> AuthMW --> Ctrl --> ErrMW
    end

    subgraph Data ["Data Tier (MongoDB + Mongoose)"]
        Users[("users collection")]
        Jobs[("jobs collection")]
        Apps[("applications collection")]
    end

    AuthCtx -- "REST JSON + Bearer JWT" --> Routes
    Ctrl -- "Mongoose ODM Queries" --> Users
    Ctrl -- "Mongoose ODM Queries" --> Jobs
    Ctrl -- "Mongoose ODM Queries" --> Apps
```

---

## 14. Frontend Architecture

The frontend (`client/`) is structured around clear separation between reusable UI components, page-level views, layout shells, and data/API modules:

```text
client/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              # Application bootstrap & BrowserRouter
    ├── App.jsx               # Route definitions
    ├── index.css             # Tailwind CSS entry & base tokens
    ├── layouts/
    │   └── MainLayout.jsx    # Shared Navbar, content container, Footer
    ├── components/
    │   ├── Navbar.jsx        # Responsive navigation bar with mobile menu
    │   ├── JobCard.jsx       # Reusable job summary card
    │   ├── StatusBadge.jsx   # Consistent status pill styling
    │   ├── StatCard.jsx      # Dashboard metric card
    │   └── MockDataBanner.jsx # Clearly labels Task 1 mock preview screens
    ├── pages/
    │   ├── HomePage.jsx      # Modern SaaS landing page + featured jobs
    │   ├── JobsPage.jsx      # Job listings with search/filter controls (mock preview)
    │   ├── CandidateDashboardPage.jsx  # Candidate dashboard preview (mock data)
    │   ├── RecruiterDashboardPage.jsx  # Recruiter dashboard preview (mock data)
    │   └── AuthPreviewPage.jsx         # Planned Login/Register screens preview
    └── data/
        └── mockData.js       # Clearly labeled Task 1 mock jobs & applications
```

In **Task 1**, the frontend runs standalone with clearly labeled mock datasets in `src/data/mockData.js`. In **Task 3**, a `src/services/api.js` module and `AuthContext` will replace mock data with live `fetch`/Axios calls to the Express API.

---

## 15. Backend Architecture

The backend (`server/`) uses a layered Express.js architecture:

```text
server/
├── package.json
└── src/
    ├── server.js                  # Entry point: loads config, starts HTTP server
    ├── app.js                     # Express app setup: CORS, JSON parser, routes, error middleware
    ├── config/
    │   ├── env.js                 # Centralized environment variable loader & defaults
    │   └── db.js                  # MongoDB/Mongoose connection helper (ready for Task 2)
    ├── models/
    │   ├── User.js                # Mongoose User schema & indexes
    │   ├── Job.js                 # Mongoose Job schema & indexes
    │   └── Application.js         # Mongoose Application schema & unique constraint
    ├── middleware/
    │   ├── authPlaceholder.js # Task 2 JWT & role middleware stubs (501)
    │   ├── notFound.js        # 404 handler for unknown routes
    │   └── errorHandler.js    # Centralized JSON error formatter
    ├── controllers/
    │   └── healthController.js    # Health check controller (active in Task 1)
    └── routes/
        ├── healthRoutes.js        # GET /api/health
        └── index.js               # Root API router mounting module routes
```

**Request Lifecycle:**
1. Incoming request passes through `cors()` and `express.json()`.
2. Router matches path under `/api/*`.
3. Protected routes pass through `protect` (JWT verification) and `authorizeRole(...)` middleware.
4. Controller validates inputs, delegates database operations to Mongoose models, and sends structured JSON.
5. Unmatched routes hit `notFound`; thrown or forwarded errors hit `errorHandler`.

---

## 16. Database Architecture

InternTrack uses **MongoDB** accessed through **Mongoose**. Three primary collections store all persistent domain state:

1. `users`: Stores candidate and recruiter accounts with hashed passwords and role metadata.
2. `jobs`: Stores job postings created by recruiters, including skill tags and active/inactive flags.
3. `applications`: Stores candidate submissions linking a `User` (`candidateId`) to a `Job` (`jobId`) along with tracking status.

Mongoose `timestamps: true` manages `createdAt` and `updatedAt` automatically on `User` and `Job`, while `Application` maps creation time to `appliedAt` and update time to `updatedAt` via `timestamps: { createdAt: 'appliedAt', updatedAt: 'updatedAt' }`.

---

## 17. Database Schema

### 17.1 `User` Collection (`users`)

| Field | Type | Required | Validation / Constraints | Purpose |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Unique identifier for each user. |
| `name` | `String` | Yes | `trim: true`, `minlength: 2`, `maxlength: 80` | Display name of candidate or recruiter. |
| `email` | `String` | Yes | `unique: true`, `lowercase: true`, `trim: true`, email regex | Login identifier and contact address. |
| `passwordHash` | `String` | Yes | `select: false` by default | `bcrypt` hashed password (never returned in API responses). |
| `role` | `String` | Yes | `enum: ['candidate', 'recruiter']` | Determines RBAC permissions across API and UI. |
| `createdAt` | `Date` | Auto | Managed by Mongoose timestamps | Account creation timestamp. |
| `updatedAt` | `Date` | Auto | Managed by Mongoose timestamps | Last profile update timestamp. |

**Indexes:**
- `{ email: 1 }` (`unique: true`) — Fast login lookups and duplicate email prevention.

---

### 17.2 `Job` Collection (`jobs`)

| Field | Type | Required | Validation / Constraints | Purpose |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Unique identifier for each job listing. |
| `title` | `String` | Yes | `trim: true`, `minlength: 3`, `maxlength: 120` | Job role title (e.g., "Frontend Developer Intern"). |
| `company` | `String` | Yes | `trim: true`, `minlength: 2`, `maxlength: 100` | Hiring company or organization name. |
| `location` | `String` | Yes | `trim: true`, `maxlength: 100` | Job location or work mode (e.g., "Remote", "Bengaluru"). |
| `description` | `String` | Yes | `trim: true`, `minlength: 20`, `maxlength: 5000` | Full role responsibilities, eligibility, and details. |
| `skills` | `[String]` | Yes | Non-empty array of trimmed strings | Required technical/soft skills for filtering and matching. |
| `createdBy` | `ObjectId` | Yes | `ref: 'User'` | References the recruiter who owns the listing. |
| `isActive` | `Boolean` | Yes | `default: true` | Controls whether candidates can view/apply to the job. |
| `createdAt` | `Date` | Auto | Managed by Mongoose timestamps | Listing creation timestamp. |
| `updatedAt` | `Date` | Auto | Managed by Mongoose timestamps | Last listing modification timestamp. |

**Indexes:**
- `{ isActive: 1, createdAt: -1 }` — Optimizes paginated active job feeds sorted newest-first.
- `{ createdBy: 1, createdAt: -1 }` — Optimizes recruiter dashboard queries for owned jobs.
- `{ skills: 1 }` and `{ location: 1 }` — Supports skill and location filtering.
- `{ title: 'text', company: 'text', description: 'text' }` — Supports keyword search queries.

---

### 17.3 `Application` Collection (`applications`)

| Field | Type | Required | Validation / Constraints | Purpose |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key | Unique identifier for each application. |
| `jobId` | `ObjectId` | Yes | `ref: 'Job'` | Target job listing being applied to. |
| `candidateId` | `ObjectId` | Yes | `ref: 'User'` | Candidate user submitting the application. |
| `resumeUrl` | `String` | Yes | `trim: true`, valid `http://` or `https://` URL | External link to candidate's resume (e.g., Google Drive, PDF URL). |
| `coverNote` | `String` | No | `trim: true`, `maxlength: 1500`, `default: ''` | Optional short pitch or note from candidate to recruiter. |
| `status` | `String` | Yes | `enum: ['Applied', 'Under Review', 'Shortlisted', 'Rejected']`, `default: 'Applied'` | Current stage in the hiring pipeline. |
| `appliedAt` | `Date` | Auto | Managed by Mongoose timestamps (`createdAt: 'appliedAt'`) | Timestamp when the candidate submitted the application. |
| `updatedAt` | `Date` | Auto | Managed by Mongoose timestamps | Timestamp of latest status change. |

**Unique Constraint & Duplicate Prevention Rule:**
- **Compound Unique Index:** `{ jobId: 1, candidateId: 1 }` with `{ unique: true }`.
- **Enforcement:** Prevents the same candidate from applying to the same job more than once. Before saving, the controller checks for an existing `(jobId, candidateId)` document and returns `409 Conflict` if found; the unique index acts as a race-condition-safe database guarantee.

**Additional Indexes:**
- `{ candidateId: 1, appliedAt: -1 }` — Optimizes `GET /api/applications/me`.
- `{ jobId: 1, status: 1, appliedAt: -1 }` — Optimizes `GET /api/jobs/:id/applications` and status filtering.

---

## 18. Collection Relationships

- **User (Recruiter) -> Job (`1 : N`):** One recruiter user (`User._id`) can create many jobs (`Job.createdBy`).
- **Job -> Application (`1 : N`):** One job (`Job._id`) can receive many applications (`Application.jobId`).
- **User (Candidate) -> Application (`1 : N`):** One candidate user (`User._id`) can submit many applications (`Application.candidateId`), at most one per distinct job.
- **Candidate <-> Job (`M : N` via `Application`):** `Application` serves as the associative join collection connecting candidates and jobs with application-specific attributes (`resumeUrl`, `coverNote`, `status`, `appliedAt`).

### Database Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role
        date createdAt
        date updatedAt
    }

    JOB {
        ObjectId _id PK
        string title
        string company
        string location
        string description
        string skills "array of skill tags"
        ObjectId createdBy FK
        boolean isActive
        date createdAt
        date updatedAt
    }

    APPLICATION {
        ObjectId _id PK
        ObjectId jobId FK
        ObjectId candidateId FK
        string resumeUrl
        string coverNote
        string status
        date appliedAt
        date updatedAt
    }

    USER ||--o{ JOB : "creates (recruiter)"
    USER ||--o{ APPLICATION : "submits (candidate)"
    JOB ||--o{ APPLICATION : "receives"
```

---

## 19. REST API Design

All API endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`. Full OpenAPI 3.0 schemas are defined in [api-spec.yaml](./api-spec.yaml).

### Standard Error Response Format

All `4xx` and `5xx` responses return a consistent JSON envelope:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "email",
        "message": "Please provide a valid email address"
      }
    ]
  }
}
```

### 19.1 System Health Endpoint (Implemented in Task 1)

| Method | Endpoint | Auth | Role | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Any | Verify Express server availability and uptime. |

### 19.2 Authentication Endpoints (Planned for Task 2)

| Method | Endpoint | Auth | Role | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Any | Register a new candidate or recruiter account and return JWT. |
| `POST` | `/api/auth/login` | Public | Any | Authenticate credentials and return JWT + user summary. |
| `GET` | `/api/auth/me` | Required | Candidate / Recruiter | Return current authenticated user profile. |

### 19.3 Job Endpoints (Planned for Task 2)

| Method | Endpoint | Auth | Role | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/jobs` | Public | Any | List jobs with pagination (`page`, `limit`) and filters (`search`, `location`, `skill`, `isActive`). |
| `GET` | `/api/jobs/:id` | Public | Any | Retrieve full details for a single job by ID. |
| `POST` | `/api/jobs` | Required | Recruiter | Create a new job listing (`createdBy` set from `req.user.id`). |
| `PATCH` | `/api/jobs/:id` | Required | Recruiter (Owner) | Update job fields or toggle `isActive`. |
| `DELETE` | `/api/jobs/:id` | Required | Recruiter (Owner) | Delete a job listing owned by the authenticated recruiter. |

#### Pagination & Filtering Query Parameters (`GET /api/jobs`)
- `page` (integer, default `1`): Page number (1-indexed).
- `limit` (integer, default `10`, max `50`): Results per page.
- `search` (string): Case-insensitive match on `title`, `company`, or `description`.
- `location` (string): Case-insensitive filter on `location`.
- `skill` (string): Filter jobs whose `skills` array contains the specified skill.
- `isActive` (boolean, default `true`): Filter active vs. closed listings.

### 19.4 Application Endpoints (Planned for Task 2)

| Method | Endpoint | Auth | Role | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/jobs/:id/applications` | Required | Candidate | Apply to an active job (`resumeUrl`, `coverNote`). Prevents duplicates (`409`). |
| `GET` | `/api/applications/me` | Required | Candidate | Retrieve authenticated candidate's application history with job summary. |
| `GET` | `/api/jobs/:id/applications` | Required | Recruiter (Owner) | Retrieve all applications for a specific job owned by the recruiter. |
| `PATCH` | `/api/applications/:id/status` | Required | Recruiter (Owner) | Update application status (`Applied`, `Under Review`, `Shortlisted`, `Rejected`). |

### Sample Request & Response Payloads

#### `POST /api/auth/register`
- **Request (`201 Created`):**
  ```json
  {
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "password": "StrongPassword123!",
    "role": "candidate"
  }
  ```
- **Response (`201 Created`):**
  ```json
  {
    "success": true,
    "data": {
      "token": "<jwt_token>",
      "user": {
        "id": "665f1a2b3c4d5e6f7a8b9c0d",
        "name": "Aarav Sharma",
        "email": "aarav@example.com",
        "role": "candidate"
      }
    }
  }
  ```

#### `POST /api/auth/login`
- **Request:**
  ```json
  {
    "email": "aarav@example.com",
    "password": "StrongPassword123!"
  }
  ```
- **Response (`200 OK`):** Same structure as registration `201` response. Invalid credentials return `401 Unauthorized`.

#### `GET /api/auth/me`
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "role": "candidate",
      "createdAt": "2026-12-01T10:00:00.000Z"
    }
  }
  ```

#### `GET /api/jobs?page=1&limit=10&location=Remote&skill=React`
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "items": [
        {
          "id": "665f2b3c4d5e6f7a8b9c0d1e",
          "title": "Frontend Developer Intern",
          "company": "Swynex Labs",
          "location": "Remote",
          "description": "Build responsive React interfaces and integrate REST APIs.",
          "skills": ["React", "JavaScript", "Tailwind CSS"],
          "isActive": true,
          "createdAt": "2026-12-02T09:30:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "totalItems": 1,
        "totalPages": 1
      }
    }
  }
  ```

#### `POST /api/jobs` (Recruiter Only)
- **Request:**
  ```json
  {
    "title": "Backend Node.js Intern",
    "company": "Swynex Labs",
    "location": "Bengaluru",
    "description": "Design REST APIs with Express.js and MongoDB for internal products.",
    "skills": ["Node.js", "Express.js", "MongoDB"]
  }
  ```
- **Response (`201 Created`):** Returns the newly created job object with `createdBy` and `isActive: true`.

#### `POST /api/jobs/:id/applications` (Candidate Only)
- **Request:**
  ```json
  {
    "resumeUrl": "https://example.com/resumes/aarav-sharma.pdf",
    "coverNote": "Built two full-stack MERN projects and eager to contribute."
  }
  ```
- **Response (`201 Created`):**
  ```json
  {
    "success": true,
    "data": {
      "id": "665f3c4d5e6f7a8b9c0d1e2f",
      "jobId": "665f2b3c4d5e6f7a8b9c0d1e",
      "candidateId": "665f1a2b3c4d5e6f7a8b9c0d",
      "resumeUrl": "https://example.com/resumes/aarav-sharma.pdf",
      "coverNote": "Built two full-stack MERN projects and eager to contribute.",
      "status": "Applied",
      "appliedAt": "2026-12-03T14:20:00.000Z"
    }
  }
  ```
- **Duplicate Attempt (`409 Conflict`):** Returned when candidate has already applied to `:id`.

#### `PATCH /api/applications/:id/status` (Recruiter Owner Only)
- **Request:**
  ```json
  {
    "status": "Shortlisted"
  }
  ```
- **Response (`200 OK`):** Returns updated application with `status: "Shortlisted"` and new `updatedAt`.

---

## 20. Frontend Screens and Their Purposes

| # | Screen | Route | Audience | Purpose | Task 1 Status |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Home Page** | `/` | Public | Introduce InternTrack, highlight candidate/recruiter workflows, and preview featured jobs. | Implemented (with mock featured jobs) |
| 2 | **Login** | `/login` | Public | Authenticate existing users and store JWT session. | Planned UI preview |
| 3 | **Register** | `/register` | Public | Create candidate or recruiter accounts with role selection. | Planned UI preview |
| 4 | **Jobs Listing** | `/jobs` | Public / All | Search, filter, and browse paginated job cards. | Implemented (mock data) |
| 5 | **Job Details** | `/jobs/:id` | Public / All | Display full job description, required skills, and candidate application form. | Planned (Task 3) |
| 6 | **Candidate Dashboard** | `/candidate/dashboard` | Candidate | Summary metrics (Applied, Under Review, Shortlisted) and recent applications. | Implemented preview (mock data) |
| 7 | **My Applications** | `/candidate/applications` | Candidate | Detailed chronological table of submitted applications and statuses. | Planned (Task 3) |
| 8 | **Recruiter Dashboard** | `/recruiter/dashboard` | Recruiter | Overview of active listings, total applicants, and quick management actions. | Implemented preview (mock data) |
| 9 | **Create / Edit Job** | `/recruiter/jobs/new`, `/recruiter/jobs/:id/edit` | Recruiter | Form to publish new listings or update existing ones. | Planned (Task 3) |
| 10 | **Applicants Management** | `/recruiter/jobs/:id/applicants` | Recruiter | Review applicants for a job and update status dropdown (`Applied` -> `Shortlisted`). | Planned (Task 3) |

---

## 21. Authentication and Authorization

1. **Password Storage:** During registration, raw passwords are never stored. `bcrypt.hash(password, 10)` generates a salted hash saved in `passwordHash`.
2. **Token Issuance:** On successful registration or login, Express signs a JWT containing `{ sub: user._id, role: user.role }` using `JWT_SECRET` and expiration `JWT_EXPIRES_IN`.
3. **Request Verification (`protect` middleware):** Extracts `Bearer <token>` from the `Authorization` header, verifies signature and expiry, loads user identity (excluding `passwordHash`), and attaches `req.user`.
4. **Role Authorization (`authorizeRole(...roles)`):** Ensures `req.user.role` matches permitted roles for the endpoint, returning `403 Forbidden` otherwise.
5. **Resource Ownership Verification:** Before mutating a job (`PATCH`/`DELETE /api/jobs/:id`), reading job applicants (`GET /api/jobs/:id/applications`), or updating application status (`PATCH /api/applications/:id/status`), the controller verifies `job.createdBy.equals(req.user.id)`.

---

## 22. Security Considerations

- **No Secrets in Version Control:** `.env` files are excluded via `.gitignore`; only `.env.example` placeholders are committed.
- **CORS Restriction:** Express CORS middleware restricts origins to `CLIENT_URL` rather than allowing arbitrary origins in production.
- **Input Validation & Sanitization:** Reject unexpected fields (e.g., prevent mass-assignment of `role` changes or `status` manipulation by candidates) and validate MongoDB `ObjectId` parameters before querying to avoid malformed query errors.
- **URL Validation on `resumeUrl`:** Allow only `http:` and `https:` schemes to block `javascript:` or `data:` XSS payloads when recruiters click candidate resume links.
- **Password & Token Hygiene:** Never include `passwordHash` in JSON responses or server logs; avoid leaking stack traces in production error responses (`NODE_ENV=production`).
- **Rate Limiting (Planned Task 2/4):** Apply rate limiting on `/api/auth/login` and `/api/auth/register` to mitigate brute-force attempts.

---

## 23. Error Handling

Backend errors follow a predictable pipeline:

1. **Operational Errors:** Controllers/services construct custom `AppError` instances carrying `statusCode`, `code`, and human-readable `message` (and optional `details` array).
2. **Mongoose / Validation Errors:** Centralized `errorHandler` translates:
   - Mongoose `ValidationError` -> `400 Bad Request` (`VALIDATION_ERROR`)
   - Mongoose `CastError` (invalid `ObjectId`) -> `400 Bad Request` (`INVALID_ID`)
   - MongoDB duplicate key (`11000`, e.g., duplicate email or duplicate job application) -> `409 Conflict` (`DUPLICATE_RESOURCE`)
   - JWT `JsonWebTokenError` / `TokenExpiredError` -> `401 Unauthorized` (`UNAUTHORIZED`)
3. **404 Not Found:** Unknown API routes pass through `notFound` middleware returning `404` JSON.
4. **Unhandled Errors:** Unexpected errors log server-side and return `500 Internal Server Error` without exposing internal stack traces when `NODE_ENV === 'production'`.

---

## 24. Future Scalability

- **Database Indexing & Read Scaling:** Existing compound indexes support horizontal scaling via MongoDB Atlas replica sets and read preferences for public job browsing.
- **File Storage Offloading:** Upgrade `resumeUrl` from external link input to direct presigned uploads via AWS S3 or Cloudinary without changing core application workflow.
- **Email & In-App Notifications:** Trigger asynchronous notifications (e.g., via job queue) when a candidate's application status changes to `Shortlisted` or `Rejected`.
- **Caching:** Cache hot public `GET /api/jobs` pages in Redis with short TTLs to reduce database read load.
- **Audit Logging:** Track recruiter status transitions with actor and timestamp history for compliance.

---

## 25. Development Roadmap (Tasks 1–4)

| Phase | Scope | Key Deliverables |
| :--- | :--- | :--- |
| **Task 1 (Current)** | **Project Architecture & Starter Setup** | `docs/architecture.md`, `docs/api-spec.yaml`, Mermaid diagrams, `SWYNEX-InternTrack` starter repo, working Express `GET /api/health`, working React + Vite UI with mock previews, GitHub publication. |
| **Task 2** | **Backend & Database Implementation** | MongoDB Atlas/local connection, full Mongoose models, JWT + `bcrypt` auth (`/api/auth/*`), job CRUD with pagination/filtering (`/api/jobs/*`), application submission with duplicate guard and recruiter status updates (`/api/applications/*`), API integration tests. |
| **Task 3** | **Frontend Integration** | Auth context & protected routes, Login/Register forms, live job search/filter page, Job Details + Apply modal/form, Candidate My Applications page, Recruiter Create/Edit Job & Applicants Management pages replacing Task 1 mock data. |
| **Task 4** | **Testing, Polish & Deployment** | End-to-end verification, security hardening (helmet, rate-limiting), production build optimization, environment configuration, cloud deployment (e.g., Render/Railway + Vercel + MongoDB Atlas), and final documentation. |

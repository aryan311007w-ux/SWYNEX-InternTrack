# InternTrack – Task 2 Implementation Documentation (Backend API & Database)

**Project:** InternTrack – Recruitment Portal  
**Repository:** `SWYNEX-InternTrack` (https://github.com/aryan311007w-ux/SWYNEX-InternTrack)  
**Stage:** SWYNEX Full Stack Developer Internship — Task 2

---

## 1. Backend Architecture

The `server/` workspace implements a modular Express.js REST API layered by responsibility:

```text
server/
├── package.json
├── src/
│   ├── server.js                      # Connects to MongoDB safely, then starts HTTP server
│   ├── app.js                         # Express instance: CORS, JSON parsing, API router, error handling
│   ├── config/
│   │   ├── env.js                     # Loads .env and normalizes PORT, MONGO_URI, JWT_SECRET, CLIENT_URL
│   │   └── db.js                      # Mongoose connection lifecycle, listeners, and health helper
│   ├── models/
│   │   ├── Job.js                     # Task 2 Job Mongoose schema, validation, and indexes
│   │   ├── User.js                    # User schema (candidate/recruiter roles, email uniqueness)
│   │   └── Application.js             # Task 1 schema blueprint (API wiring scheduled for Task 3)
│   ├── middleware/
│   │   ├── requireDatabase.js         # Returns 503 DATABASE_UNAVAILABLE when MongoDB is disconnected
│   │   ├── authMiddleware.js          # JWT verification (protect, optionalAuth, authorizeRole)
│   │   ├── authPlaceholder.js         # 501 stub for not-yet-implemented Application endpoints
│   │   ├── notFound.js                # 404 JSON response for unmatched routes
│   │   └── errorHandler.js            # Centralized error mapper (Validation, CastError, 11000, JWT, JSON)
│   ├── controllers/
│   │   ├── healthController.js        # GET /api/health (reports API and database state)
│   │   ├── jobController.js           # Full Jobs CRUD (create, list/filter, getById, update, delete)
│   │   └── authController.js          # Register (bcryptjs), login (JWT), and profile (/me)
│   └── routes/
│       ├── index.js                   # Mounts /health, /jobs, /auth, and Task 3 501 placeholders
│       ├── healthRoutes.js
│       ├── jobRoutes.js
│       └── authRoutes.js
└── tests/
    └── api.test.js                    # Automated Node test suite with real MongoDB persistence checks
```

---

## 2. MongoDB Configuration

Database connectivity is handled in `server/src/config/db.js` and `server/src/config/env.js`:

- Reads `MONGO_URI` (with fallback to `MONGODB_URI` for Task 1 compatibility, or `mongodb://127.0.0.1:27017/interntrack` in local development).
- Configures Mongoose with `strictQuery: true` and `serverSelectionTimeoutMS: 5000`.
- Registers connection listeners (`connected`, `error`, `disconnected`).
- **Safe Startup:** `server.js` awaits `connectDatabase()`. If MongoDB is unreachable, the server logs the connection error and continues serving `/api/health` (`database: "disconnected"`), while `requireDatabase` returns HTTP `503 SERVICE_UNAVAILABLE` on DB-backed endpoints rather than crashing or timing out.

---

## 3. Database Schema (`Job` Model)

Defined in `server/src/models/Job.js`:

| Field | Type | Required | Validation / Defaults |
| :--- | :--- | :---: | :--- |
| `title` | `String` | Yes | `trim: true`, `minlength: 2`, `maxlength: 120` |
| `company` | `String` | Yes | `trim: true`, `minlength: 2`, `maxlength: 100` |
| `location` | `String` | Yes | `trim: true`, `minlength: 2`, `maxlength: 100` |
| `description` | `String` | Yes | `trim: true`, `minlength: 10`, `maxlength: 5000` |
| `salary` | `Number` | No | `default: 0`, `min: 0`, finite number check |
| `jobType` | `String` | Yes | `enum: ['Full-time', 'Part-time', 'Internship']`, `default: 'Full-time'` |
| `requirements` | `[String]` | No | `default: []`, trimmed non-empty strings |
| `status` | `String` | Yes | `enum: ['Open', 'Closed']`, `default: 'Open'` |
| `createdBy` | `ObjectId` | No | `ref: 'User'`, `default: null` (populated if JWT provided) |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` |

**Indexes:**
- `{ status: 1, jobType: 1, createdAt: -1 }`
- `{ createdBy: 1, createdAt: -1 }`
- `{ location: 1 }`
- `{ title: 'text', company: 'text', description: 'text' }`

---

## 4. API Endpoint Documentation

### Health Check
- `GET /api/health` — Returns `{ success: true, data: { status: "ok", database: "connected" | "disconnected", ... } }` (`200 OK`).

### Jobs CRUD (`/api/jobs`)

| Method | Path | Description | Success Code | Error Codes |
| :--- | :--- | :--- | :---: | :--- |
| `POST` | `/api/jobs` | Create and persist a new job listing | `201` | `400`, `503` |
| `GET` | `/api/jobs` | List jobs with optional `status`, `jobType`, `location`, `search`, `page`, `limit` | `200` | `400`, `503` |
| `GET` | `/api/jobs/:id` | Retrieve a single job by ObjectId | `200` | `400`, `404`, `503` |
| `PUT` | `/api/jobs/:id` | Update job fields with Mongoose validation | `200` | `400`, `404`, `503` |
| `PATCH` | `/api/jobs/:id` | Alias for `PUT /api/jobs/:id` | `200` | `400`, `404`, `503` |
| `DELETE` | `/api/jobs/:id` | Delete an existing job by ObjectId | `200` | `400`, `404`, `503` |

### Authentication (`/api/auth`)

| Method | Path | Auth | Description | Success Code |
| :--- | :--- | :---: | :--- | :---: |
| `POST` | `/api/auth/register` | Public | Register user (`candidate`/`recruiter`), hash password with `bcryptjs`, return JWT | `201` |
| `POST` | `/api/auth/login` | Public | Verify email/password and return signed JWT | `200` |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user profile | `200` |

Full OpenAPI 3.0.3 definitions are available in [api-spec.yaml](./api-spec.yaml).

---

## 5. Example JSON Requests & Responses

### Create Job (`POST /api/jobs`)
**Request:**
```json
{
  "title": "Backend Developer Intern",
  "company": "Swynex Labs",
  "location": "Remote",
  "description": "Build Express REST APIs and Mongoose schemas for InternTrack.",
  "salary": 20000,
  "jobType": "Internship",
  "requirements": ["Node.js", "Express.js", "MongoDB"],
  "status": "Open"
}
```
**Response (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "_id": "67591234abcd5678ef901234",
    "title": "Backend Developer Intern",
    "company": "Swynex Labs",
    "location": "Remote",
    "description": "Build Express REST APIs and Mongoose schemas for InternTrack.",
    "salary": 20000,
    "jobType": "Internship",
    "requirements": ["Node.js", "Express.js", "MongoDB"],
    "status": "Open",
    "createdBy": null,
    "createdAt": "2026-12-11T05:30:00.000Z",
    "updatedAt": "2026-12-11T05:30:00.000Z"
  }
}
```

### Validation Error (`400 Bad Request`)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "salary",
        "message": "Salary must be a finite number greater than or equal to 0"
      }
    ]
  }
}
```

### Invalid ObjectId (`400 Bad Request`)
```json
{
  "success": false,
  "error": {
    "code": "INVALID_ID",
    "message": "Invalid job ID format: invalid-object-id"
  }
}
```

### Not Found (`404 Not Found`)
```json
{
  "success": false,
  "error": {
    "code": "JOB_NOT_FOUND",
    "message": "Job not found for id: 67591234abcd5678ef909999"
  }
}
```

---

## 6. Installation & Environment Setup

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

Create `server/.env` from `.env.example` (never commit `.env`):
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/interntrack
JWT_SECRET=replace_with_a_secure_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

---

## 7. Running Frontend and Backend

```bash
# Terminal 1 – Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 – Frontend Vite App (http://localhost:5173)
cd client
npm run dev
```

The frontend `Jobs` page (`client/src/pages/JobsPage.jsx`) fetches live jobs from `GET /api/jobs` and cleanly falls back to static mock data (`MOCK_JOBS`) with a visible notice banner if the backend or MongoDB is unreachable.

---

## 8. How to Test the APIs

Run the automated integration test suite (uses `node --test` and an ephemeral real `mongod` instance via `mongodb-memory-server`, or `TEST_MONGO_URI` if provided):

```bash
cd server
npm test
```

Syntax check & frontend production build:
```bash
cd server && npm run check
cd ../client && npm run build
```

---

## 9. Actual Test Results (Observed)

- **Backend Integration Suite (`npm test` in `server/`):**
  - Executed `14` tests across `4` suites against MongoDB `8.3.16` (`mongodb-memory-server`): **`14 passed, 0 failed`** (`exit code 0`).
  - Covered all 10 required Jobs CRUD & persistence cases (verified directly via `Job.findById()` in MongoDB after `POST`, `PUT`, and `DELETE`), plus invalid status/JSON checks, `register`/`login`/`/me` authentication checks, and disconnected-database `503` handling.
- **MongoDB Host Status Note:** No external persistent MongoDB server (`mongod` daemon or Atlas `MONGO_URI`) was running on this host during verification. Starting `server/src/server.js` directly verified safe startup (`GET /api/health` returned `200` with `database: "disconnected"`).
- **Frontend Production Build (`npm run build` in `client/`):**
  - `vite v6.4.6` transformed `54` modules and built `client/dist/` in `3.68s` (`exit code 0`).
- **OpenAPI Spec Check (`docs/api-spec.yaml`):**
  - Validated OpenAPI `3.0.3` YAML (`9` paths, `17` component schemas, all `$ref` links valid).

---

## 10. Implemented vs. Not-Yet-Implemented Features

### Implemented in Task 2
- Safe MongoDB/Mongoose connection (`server/src/config/db.js`, `MONGO_URI` env config).
- Complete `Job` Mongoose model with validation, trimming, defaults, and indexes.
- Complete Jobs CRUD API (`POST`, `GET` with filters/pagination, `GET /:id`, `PUT`/`PATCH /:id`, `DELETE /:id`).
- Centralized Express error handling (`ValidationError`, `CastError`, `11000`, `SyntaxError`, JWT errors, `503` disconnected DB).
- JWT + `bcryptjs` authentication (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `protect` & `authorizeRole` middleware).
- React `JobsPage` connected to `GET /api/jobs` with automatic mock-data fallback.
- Automated `node:test` integration suite verifying real `mongod` persistence.

### Not Yet Implemented (Scheduled for Task 3 / Task 4)
- Candidate/Recruiter application submission & status-update endpoints (`/api/jobs/:id/applications`, `/api/applications/me`, `/api/applications/:id/status` currently return `501 NOT_IMPLEMENTED`).
- Frontend Auth state, Login/Register form submission, Job creation/editing UI, and Candidate/Recruiter live dashboards (currently labeled mock previews).
- Production cloud deployment and rate limiting.

# InternTrack – Task 3 Frontend Integration Documentation

**Project:** InternTrack – Recruitment Portal  
**Repository:** `SWYNEX-InternTrack` (https://github.com/aryan311007w-ux/SWYNEX-InternTrack)  
**Stage:** SWYNEX Full Stack Developer Internship — Task 3

---

## 1. Frontend Architecture

The React + Vite frontend (`client/`) is organized around centralized API services, global authentication context, reusable UI primitives, and route-level pages:

```text
client/
├── .env.example                    # VITE_API_URL=http://localhost:5000/api
├── index.html
├── package.json
├── vite.config.js
├── tests/
│   └── services.test.js            # Unit tests for api.js, authService.js, jobService.js
└── src/
    ├── main.jsx                    # BrowserRouter + AuthProvider root
    ├── App.jsx                     # Public, Protected, and 404 routes
    ├── index.css                   # Tailwind CSS v4 entry
    ├── context/
    │   └── AuthContext.jsx         # Auth state, token hydration via /auth/me, login/register/logout
    ├── services/
    │   ├── api.js                  # Centralized fetch wrapper, JWT attachment, timeout/abort, ApiError
    │   ├── authService.js          # registerUser, loginUser, getCurrentUser, logoutUser
    │   └── jobService.js           # getJobs, getJobById, createJob, updateJob, deleteJob
    ├── layouts/
    │   └── MainLayout.jsx          # Shared Navbar, main container, Footer
    ├── components/
    │   ├── Navbar.jsx              # Responsive nav with authenticated user badge & logout
    │   ├── ProtectedRoute.jsx      # Route guard redirecting unauthenticated users to /login
    │   ├── JobCard.jsx             # Job summary card linking to /jobs/:id
    │   ├── JobForm.jsx             # Reusable Create/Edit job form with validation
    │   ├── ConfirmModal.jsx        # Confirmation dialog for destructive actions (Delete Job)
    │   ├── LoadingSpinner.jsx      # Accessible inline spinner
    │   ├── SkeletonLoader.jsx      # Card, table, and detail loading skeletons
    │   ├── ErrorMessage.jsx        # Structured API/validation error banner with Retry
    │   ├── EmptyState.jsx          # Empty/no-results UI with optional reset action
    │   ├── MockDataBanner.jsx      # Explicit label whenever demo mock data is displayed
    │   ├── StatCard.jsx            # Dashboard KPI card
    │   └── StatusBadge.jsx         # Application status pill
    └── pages/
        ├── HomePage.jsx            # Landing page + live featured open jobs (explicit mock fallback option)
        ├── JobsPage.jsx            # Live paginated & filtered jobs board
        ├── JobDetailsPage.jsx      # Full job details + honest application status notice
        ├── LoginPage.jsx           # Functional login form (POST /api/auth/login)
        ├── RegisterPage.jsx        # Functional registration form (POST /api/auth/register)
        ├── CandidateDashboardPage.jsx  # Protected candidate view (live open job count + mock app preview)
        ├── RecruiterDashboardPage.jsx  # Protected recruiter CRUD console (total/open/closed stats)
        └── NotFoundPage.jsx        # 404 fallback route
```

---

## 2. Pages & Reusable Components

| Route | Page Component | Access | Backend Endpoints Used |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | Public | `GET /api/jobs?status=Open&limit=3` |
| `/jobs` | `JobsPage` | Public | `GET /api/jobs` (search, location, jobType, status, page, limit) |
| `/jobs/:id` | `JobDetailsPage` | Public | `GET /api/jobs/:id` |
| `/login` | `LoginPage` | Public | `POST /api/auth/login` |
| `/register` | `RegisterPage` | Public | `POST /api/auth/register` |
| `/candidate/dashboard` | `CandidateDashboardPage` | Protected | `GET /api/auth/me`, `GET /api/jobs?status=Open&limit=1` |
| `/recruiter/dashboard` | `RecruiterDashboardPage` | Protected | `GET /api/auth/me`, `GET /api/jobs`, `POST /api/jobs`, `PUT /api/jobs/:id`, `PATCH /api/jobs/:id`, `DELETE /api/jobs/:id` |
| `*` | `NotFoundPage` | Public | — |

---

## 3. API Integration Approach

All HTTP calls pass through `apiRequest()` in `client/src/services/api.js`:

- **Base URL:** Configured via `import.meta.env.VITE_API_URL` (with fallback to `VITE_API_BASE_URL` or `http://localhost:5000/api`).
- **JWT Attachment:** When `auth: true`, reads `interntrack_token` from `localStorage` and sets `Authorization: Bearer <token>`.
- **Error Normalization:** Parses backend `{ success: false, error: { code, message, details } }` payloads into an `ApiError` instance. Network failures and request timeouts (`8000ms`) throw `ApiError` with `isNetworkError: true`.
- **401 Handling:** Triggers `setUnauthorizedHandler` registered by `AuthContext` to clear stale tokens and log the user out cleanly.
- **Request Cancellation:** Accepts `AbortController.signal` so rapid filter typing, pagination, and unmounts cancel stale in-flight requests without race conditions.

---

## 4. Authentication Flow

1. **Registration (`RegisterPage`):** Validates `name`, `email`, `password` (min 8 chars), and `role` (`candidate` / `recruiter`), calls `POST /api/auth/register`, stores the returned JWT in `localStorage` (never stores passwords), and updates `AuthContext`.
2. **Login (`LoginPage`):** Validates inputs, calls `POST /api/auth/login`, stores the JWT, and redirects to `location.state.from` or the user's dashboard.
3. **Session Persistence (`AuthContext`):** On app load, if a token exists in `localStorage`, calls `GET /api/auth/me` to restore `user`. Invalid/expired tokens are cleared automatically.
4. **Protected Routes (`ProtectedRoute`):** Displays a loading spinner while verifying the token, then redirects unauthenticated users to `/login`.
5. **Logout (`Navbar`):** Clears the stored token and resets auth state.

---

## 5. Loading, Error, Empty & Success States

- **Loading:** `SkeletonLoader` (`cards`, `table`, `detail` variants) on data fetches; `LoadingSpinner` and disabled submit buttons on Login, Register, Create/Edit Job, Status Toggle, and Delete Modal to prevent duplicate submissions.
- **Error:** `ErrorMessage` displays field-level `details` from Express/Mongoose validation, `401` credential errors, `404` missing resources, `503` disconnected DB, and network errors, with `Try again` retry buttons.
- **Mock Fallback Policy:** Failed backend requests are never silently replaced with mock data. On `HomePage` and `JobsPage`, errors are shown explicitly with a `Retry` button and an optional `Load Demo Mock Data` button that displays a visible `MockDataBanner`.
- **Empty:** `EmptyState` renders distinct messages for empty databases vs. zero search/filter matches (with `Clear filters`) and empty recruiter listings (with `+ Create Job`).
- **Success:** `RecruiterDashboardPage` displays dismissible success banners only after confirmed API responses from `POST`, `PUT`, `PATCH`, or `DELETE`.

---

## 6. Environment Configuration

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

Ensure `server/.env` is configured from `.env.example` with `PORT`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL=http://localhost:5173`.

---

## 7. Running Frontend and Backend

```bash
# Terminal 1 – Backend API (http://localhost:5000)
cd server
npm install
npm run dev

# Terminal 2 – Frontend App (http://localhost:5173)
cd client
npm install
npm run dev
```

---

## 8. Testing Performed

1. **Frontend Service Tests (`npm test` in `client/`):**
   - `4 passed, 0 failed` (`tests/services.test.js`) verifying Bearer JWT attachment, `401` unauthorized handler, network/abort error normalization, `authService` (`registerUser`, `loginUser`, `getCurrentUser`, `logoutUser`), and `jobService` CRUD calls.
2. **Frontend Production Build (`npm run build` in `client/`):**
   - `vite v6.4.6` transformed `67` modules and built `client/dist/` in `1.19s` (`exit code 0`).
3. **Backend Syntax & Integration Suite (`npm test` in `server/`):**
   - All `server/src/**/*.js` files passed `node --check`.
   - `14 passed, 0 failed` across `4` suites (`2.48s`) against `mongodb-memory-server` (`mongod` `8.3.16`), verifying all 10 Jobs CRUD & persistence cases, `register`/`login`/`/me` auth flows, and disconnected-DB `503` handling.

---

## 9. Demo Walkthrough Instructions

1. Start MongoDB, the Express server (`server/` -> `npm run dev`), and the Vite client (`client/` -> `npm run dev`).
2. Open `http://localhost:5173/register` and create a recruiter account.
3. On `/recruiter/dashboard`, click **+ Create Job**, submit a new job, edit it, toggle its status (`Open` ↔ `Closed`), and test deleting a job via the confirmation modal.
4. Visit `/jobs`, test search, location, jobType, status filters, and pagination, then click **View Details** to open `/jobs/:id`.
5. Log out from the navbar and verify `/recruiter/dashboard` redirects to `/login`.

---

## 10. Features Implemented & Known Limitations

### Implemented
- Complete API service layer (`api.js`, `authService.js`, `jobService.js`) with cancellation and normalized errors.
- Functional Registration, Login, Logout, `GET /api/auth/me` session persistence, and `ProtectedRoute`.
- Live `JobsPage` (search, filters, pagination) and `JobDetailsPage`.
- Live `RecruiterDashboardPage` with Total/Open/Closed counts, Create, Edit, Status Toggle, and Delete with confirmation.
- Loading skeletons, spinners, error states with retry, empty states, and explicit mock-data banners.

### Known Limitations (Consistent with Backend Scope)
- **Application Submission:** Backend endpoints `/api/jobs/:id/applications`, `/api/applications/me`, and `/api/applications/:id/status` currently return `501 NOT_IMPLEMENTED`. `JobDetailsPage` and `CandidateDashboardPage` clearly indicate this rather than faking submissions.
- **Recruiter Role Enforcement:** The Task 2 backend uses `optionalAuth` on `/api/jobs` without strict `role === 'recruiter'` enforcement; `RecruiterDashboardPage` displays an honest note when signed in as a candidate.

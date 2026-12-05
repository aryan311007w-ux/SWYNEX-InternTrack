# InternTrack – Task 1 Video Explanation Script (45–60 Seconds)

**Target Duration:** ~50 seconds (natural speaking pace)

---

> "Hi everyone! For Task 1 of my SWYNEX Full Stack Developer Internship, I designed the architecture and starter repository for **InternTrack**, a MERN-stack recruitment portal connecting candidates and recruiters.
>
> InternTrack supports two roles: **Candidates**, who browse jobs, apply once per listing, and track application progress; and **Recruiters**, who create and manage job postings, review applicants, and update hiring statuses from Applied to Under Review, Shortlisted, or Rejected.
>
> The stack uses **React, Vite, Tailwind CSS, and React Router** on the frontend, paired with **Node.js, Express, MongoDB, Mongoose, JWT, and bcrypt** on the backend.
>
> Our database uses three collections—`users`, `jobs`, and `applications`—with a compound unique index on `jobId` and `candidateId` to prevent duplicate applications. The REST API is documented in `docs/api-spec.yaml` covering authentication, paginated job search, and role-protected application endpoints.
>
> In Task 1, I completed the full architecture document with Mermaid diagrams, the OpenAPI spec, Mongoose model blueprints, a working Express health-check server, and a responsive React starter UI with mock previews—ready for backend implementation in Task 2."

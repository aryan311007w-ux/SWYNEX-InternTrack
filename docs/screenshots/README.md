# Application Screenshots

Automated browser capture was not available in the build environment (`Chrome DevToolsActivePort` not active).

To capture screenshots of the running application locally or from your deployed URL:

1. Start the backend (`cd server && npm run dev`) and frontend (`cd client && npm run dev`), or open your deployed Vercel URL.
2. Capture and save the following PNG screenshots in `docs/screenshots/`:
   - `01-home-page.png` — Landing page (`/`)
   - `02-jobs-listing.png` — Jobs listing with search & filters (`/jobs`)
   - `03-job-details.png` — Job details & application form (`/jobs/:id`)
   - `04-login-register.png` — Login / Registration page (`/login`, `/register`)
   - `05-candidate-dashboard.png` — Candidate dashboard (`/candidate/dashboard`)
   - `06-candidate-applications.png` — My Applications page (`/candidate/applications`)
   - `07-recruiter-dashboard.png` — Recruiter dashboard (`/recruiter/dashboard`)
   - `08-create-edit-job.png` — Create / Edit job form (`/recruiter/jobs/new`)
   - `09-recruiter-applications.png` — Recruiter applicant management (`/recruiter/jobs/:id/applications`)

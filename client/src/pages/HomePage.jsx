import { Link } from 'react-router-dom';
import JobCard from '../components/JobCard.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import { MOCK_JOBS } from '../data/mockData.js';

const HIGHLIGHTS = [
  {
    title: 'For Candidates',
    description:
      'Discover vetted internships, submit your resume URL once per role, and follow real-time hiring status.',
    cta: 'Candidate Preview',
    to: '/candidate/dashboard',
  },
  {
    title: 'For Recruiters',
    description:
      'Publish openings, toggle job visibility, review candidate portfolios, and move applicants across stages.',
    cta: 'Recruiter Preview',
    to: '/recruiter/dashboard',
  },
];

export default function HomePage() {
  const featuredJobs = MOCK_JOBS.slice(0, 3);

  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-2xs sm:p-12">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            SWYNEX Internship · Task 1 Starter
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Structured hiring for candidates and recruiters.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            InternTrack replaces scattered spreadsheets and email threads with clear job
            listings, duplicate-safe applications, and transparent status tracking.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/jobs"
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
            >
              Browse Open Roles
            </Link>
            <Link
              to="/recruiter/dashboard"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Explore Recruiter View
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
          >
            <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
            <Link
              to={item.to}
              className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              Open {item.cta} →
            </Link>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Featured Opportunities</h2>
            <p className="text-sm text-slate-500">Sample job cards using Task 1 mock data.</p>
          </div>
          <Link
            to="/jobs"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all jobs →
          </Link>
        </div>

        <MockDataBanner screenName="Home Featured Jobs" />

        <div className="grid gap-5 md:grid-cols-3">
          {featuredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>
    </div>
  );
}

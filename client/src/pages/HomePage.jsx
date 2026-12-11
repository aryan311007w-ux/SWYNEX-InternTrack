import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import JobCard from '../components/JobCard.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import { MOCK_JOBS } from '../data/mockData.js';
import { getJobs } from '../services/jobService.js';

const HIGHLIGHTS = [
  {
    title: 'For Candidates',
    description:
      'Discover open internships and full-time roles, inspect requirements, and track hiring progress.',
    cta: 'Candidate Dashboard',
    to: '/candidate/dashboard',
  },
  {
    title: 'For Recruiters',
    description:
      'Publish openings, edit job descriptions, toggle open/closed status, and manage listings in one place.',
    cta: 'Recruiter Dashboard',
    to: '/recruiter/dashboard',
  },
];

export default function HomePage() {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [useMockFallback, setUseMockFallback] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (useMockFallback) return;

    const controller = new AbortController();
    setLoading(true);
    setError('');

    async function loadFeatured() {
      try {
        const result = await getJobs({ status: 'Open', limit: 3 }, controller.signal);
        setFeaturedJobs(result.jobs);
      } catch (err) {
        if (err?.isAborted) return;
        setError(err?.message || 'Unable to load featured jobs.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadFeatured();
    return () => controller.abort();
  }, [reloadKey, useMockFallback]);

  const displayedJobs = useMockFallback ? MOCK_JOBS.slice(0, 3) : featuredJobs;

  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-2xs sm:p-12">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            SWYNEX Internship · InternTrack Portal
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Structured hiring for candidates and recruiters.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            InternTrack connects candidates with open opportunities and equips recruiters
            with a clean workspace to publish and manage job listings.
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
              Manage Job Listings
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

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Featured Opportunities</h2>
            <p className="text-sm text-slate-500">Latest open roles from the InternTrack API.</p>
          </div>
          <Link
            to="/jobs"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all jobs →
          </Link>
        </div>

        {useMockFallback && (
          <MockDataBanner
            screenName="Featured Jobs Demo"
            badge="Demo Mock Data"
            message="Backend API / MongoDB was unreachable. Displaying demo mock jobs."
          />
        )}

        {loading && !useMockFallback ? (
          <SkeletonLoader variant="cards" count={2} />
        ) : error && !useMockFallback ? (
          <div className="space-y-3">
            <ErrorMessage
              title="Unable to fetch featured jobs"
              message={error}
              onRetry={() => setReloadKey((k) => k + 1)}
            />
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
              <span>Preview with sample listings while offline?</span>
              <button
                type="button"
                onClick={() => setUseMockFallback(true)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
              >
                Show Demo Mock Data
              </button>
            </div>
          </div>
        ) : displayedJobs.length === 0 ? (
          <EmptyState
            title="No open jobs yet"
            description="Sign in to the Recruiter Dashboard to publish the first job listing."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {displayedJobs.map((job) => (
              <JobCard
                key={job._id || job.id}
                job={job}
                to={`/jobs/${job._id || job.id}`}
                actionLabel="View Details"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

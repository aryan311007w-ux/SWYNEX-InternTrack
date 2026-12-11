import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import { MOCK_JOBS } from '../data/mockData.js';
import { getJobById } from '../services/jobService.js';

export default function JobDetailsPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMock, setIsMock] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const mockMatch = MOCK_JOBS.find((item) => item.id === id);
    if (mockMatch) {
      setJob(mockMatch);
      setIsMock(true);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setIsMock(false);

    async function loadJob() {
      try {
        const fetched = await getJobById(id, controller.signal);
        setJob(fetched);
      } catch (err) {
        if (err?.isAborted) return;
        setError({
          status: err?.status || 0,
          message: err?.message || 'Failed to load job details.',
          details: err?.details || [],
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadJob();
    return () => controller.abort();
  }, [id, reloadKey]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Link to="/jobs" className="inline-block text-xs font-medium text-indigo-600 hover:underline">
          ← Back to Jobs
        </Link>
        <SkeletonLoader variant="detail" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/jobs" className="inline-block text-xs font-medium text-indigo-600 hover:underline">
          ← Back to Jobs
        </Link>
        <ErrorMessage
          title={error.status === 404 ? 'Job not found' : 'Unable to load job'}
          message={error.message}
          details={error.details}
          onRetry={error.status === 404 || error.status === 400 ? undefined : () => setReloadKey((k) => k + 1)}
        />
      </div>
    );
  }

  if (!job) return null;

  const requirements = job.requirements?.length ? job.requirements : job.skills || [];
  const statusLabel = job.status || (job.isActive ? 'Open' : 'Closed');
  const isOpen = statusLabel === 'Open';

  return (
    <div className="space-y-6">
      <Link to="/jobs" className="inline-block text-xs font-medium text-indigo-600 hover:underline">
        ← Back to all jobs
      </Link>

      {isMock && (
        <MockDataBanner
          screenName="Job Details Preview"
          badge="Demo Mock Data"
          message="Displaying static mock job details for preview."
        />
      )}

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{job.title}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {job.company} · {job.location}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              {job.jobType && (
                <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700">
                  {job.jobType}
                </span>
              )}
              {typeof job.salary === 'number' && (
                <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  Salary: {job.salary.toLocaleString()}
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-1 font-medium ${
                  isOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {statusLabel}
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-500">
            {job.createdAt && <p>Posted: {String(job.createdAt).slice(0, 10)}</p>}
            {job.updatedAt && <p className="mt-1">Updated: {String(job.updatedAt).slice(0, 10)}</p>}
          </div>
        </div>

        <section className="mt-6 space-y-2">
          <h2 className="text-sm font-semibold text-slate-900">Role Description</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {job.description}
          </p>
        </section>

        <section className="mt-6 space-y-2">
          <h2 className="text-sm font-semibold text-slate-900">Requirements</h2>
          {requirements.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {requirements.map((item) => (
                <span
                  key={item}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No specific requirements listed.</p>
          )}
        </section>

        <section className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4">
          {isOpen ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Apply for this role</h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Online application submission (`POST /api/jobs/:id/applications`) is planned for a later phase and is not yet enabled on the backend.
                </p>
              </div>
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-lg bg-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Applications Coming Soon
              </button>
            </div>
          ) : (
            <p className="text-xs font-medium text-slate-700">
              This job listing is currently closed and no longer accepting applications.
            </p>
          )}
        </section>
      </article>
    </div>
  );
}

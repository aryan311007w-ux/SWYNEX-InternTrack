import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { MOCK_JOBS } from '../data/mockData.js';
import { applyToJob } from '../services/applicationService.js';
import { getJobById } from '../services/jobService.js';

export default function JobDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMock, setIsMock] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [resumeUrl, setResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState(null);
  const [appliedApp, setAppliedApp] = useState(null);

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

  async function handleApply(event) {
    event.preventDefault();
    if (applying || !job?._id) return;

    const trimmedResume = resumeUrl.trim();
    if (!/^https?:\/\/.+/i.test(trimmedResume)) {
      setApplyError({
        message: 'Please provide a valid Resume URL starting with http:// or https://',
      });
      return;
    }

    setApplying(true);
    setApplyError(null);

    try {
      const created = await applyToJob({
        jobId: job._id,
        resumeUrl: trimmedResume,
        coverLetter: coverLetter.trim(),
      });
      setAppliedApp(created);
      setResumeUrl('');
      setCoverLetter('');
    } catch (err) {
      setApplyError({
        message: err?.message || 'Unable to submit your application.',
        details: err?.details || [],
      });
    } finally {
      setApplying(false);
    }
  }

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
          message="Displaying static mock job details. Live applications require a real backend job."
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

        <section className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
          {!isOpen ? (
            <p className="text-sm font-medium text-slate-700">
              This job listing is currently closed and no longer accepting applications.
            </p>
          ) : isMock ? (
            <p className="text-xs text-slate-600">
              This is a demo mock listing. Connect to the live backend to submit applications.
            </p>
          ) : !isAuthenticated ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Interested in this position?
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Sign in or register as a candidate to submit your application.
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Sign In to Apply
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Register
                </Link>
              </div>
            </div>
          ) : user?.role !== 'candidate' ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                You are signed in as a <span className="font-semibold">Recruiter</span>. Only candidate accounts can submit job applications.
              </p>
              <Link
                to="/recruiter/dashboard"
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Open Recruiter Dashboard
              </Link>
            </div>
          ) : appliedApp ? (
            <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">Application submitted successfully!</p>
              <p className="text-xs text-emerald-800">
                Current status: <span className="font-semibold">{appliedApp.status}</span>. You can track or withdraw this application anytime.
              </p>
              <Link
                to="/candidate/applications"
                className="inline-block rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800"
              >
                View My Applications →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4" noValidate>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Apply for this role</h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Provide a link to your resume and an optional cover letter. Duplicate applications are prevented automatically.
                </p>
              </div>

              {applyError && (
                <ErrorMessage
                  title="Unable to apply"
                  message={applyError.message}
                  details={applyError.details}
                />
              )}

              <div>
                <label htmlFor="apply-resume" className="block text-xs font-medium text-slate-700">
                  Resume URL *
                </label>
                <input
                  id="apply-resume"
                  type="url"
                  required
                  disabled={applying}
                  value={resumeUrl}
                  onChange={(e) => {
                    setResumeUrl(e.target.value);
                    if (applyError) setApplyError(null);
                  }}
                  placeholder="https://example.com/your-resume.pdf"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
                />
              </div>

              <div>
                <label htmlFor="apply-cover" className="block text-xs font-medium text-slate-700">
                  Cover Letter (optional)
                </label>
                <textarea
                  id="apply-cover"
                  rows={3}
                  disabled={applying}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Share why you are a great fit for this role..."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
                />
              </div>

              <button
                type="submit"
                disabled={applying}
                className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {applying ? <LoadingSpinner size="sm" label="Submitting..." /> : 'Submit Application'}
              </button>
            </form>
          )}
        </section>
      </article>
    </div>
  );
}

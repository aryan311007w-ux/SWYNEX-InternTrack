import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  getJobApplications,
  updateApplicationStatus,
} from '../services/applicationService.js';

const RECRUITER_STATUS_OPTIONS = [
  'Pending',
  'Reviewed',
  'Shortlisted',
  'Rejected',
  'Accepted',
];

export default function JobApplicationsPage() {
  const { id: jobId } = useParams();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    async function load() {
      try {
        const result = await getJobApplications(jobId, controller.signal);
        setJob(result.job);
        setApplications(result.applications);
      } catch (err) {
        if (err?.isAborted) return;
        setError({
          message: err?.message || 'Unable to load applications for this job.',
          details: err?.details || [],
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [jobId, reloadKey]);

  async function handleStatusChange(applicationId, nextStatus) {
    if (updatingId) return;
    setUpdatingId(applicationId);
    setActionError(null);
    setSuccessMessage('');

    try {
      const updated = await updateApplicationStatus(applicationId, nextStatus);
      setApplications((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setSuccessMessage(`Updated applicant status to "${updated.status}".`);
    } catch (err) {
      setActionError({
        message: err?.message || 'Failed to update application status.',
        details: err?.details || [],
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/recruiter/dashboard"
          className="text-xs font-medium text-indigo-600 hover:underline"
        >
          ← Back to Recruiter Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          {job ? `Applicants for ${job.title}` : 'Job Applications'}
        </h1>
        {job && (
          <p className="mt-1 text-sm text-slate-600">
            {job.company} · {job.location} · Status: {job.status}
          </p>
        )}
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {actionError && (
        <ErrorMessage
          title="Status update failed"
          message={actionError.message}
          details={actionError.details}
        />
      )}

      {loading ? (
        <SkeletonLoader variant="table" count={4} />
      ) : error ? (
        <ErrorMessage
          title="Unable to load job applications"
          message={error.message}
          details={error.details}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications received yet"
          description="Candidates who apply to this job listing will appear here."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const isUpdating = updatingId === app._id;
            const isWithdrawn = app.status === 'Withdrawn';
            return (
              <article
                key={app._id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      {app.candidateId?.name || 'Candidate'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {app.candidateId?.email || 'No email'} · Applied{' '}
                      {String(app.createdAt).slice(0, 10)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge status={app.status} />
                    {!isWithdrawn && (
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${app._id}`}
                          className="sr-only"
                        >
                          Update application status
                        </label>
                        <select
                          id={`status-${app._id}`}
                          disabled={isUpdating}
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                        >
                          {RECRUITER_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        {isUpdating && <LoadingSpinner size="sm" label="" />}
                      </div>
                    )}
                  </div>
                </div>

                {app.coverLetter && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                    {app.coverLetter}
                  </p>
                )}

                <div className="mt-4 border-t border-slate-100 pt-3 text-xs">
                  <a
                    href={app.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Open Candidate Resume ↗
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

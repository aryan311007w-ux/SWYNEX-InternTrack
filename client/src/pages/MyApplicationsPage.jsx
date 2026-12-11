import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getMyApplications, withdrawApplication } from '../services/applicationService.js';

export default function MyApplicationsPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    async function load() {
      try {
        const list = await getMyApplications(controller.signal);
        setApplications(list);
      } catch (err) {
        if (err?.isAborted) return;
        setError({
          message: err?.message || 'Unable to load your applications.',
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
  }, [reloadKey]);

  async function handleConfirmWithdraw() {
    if (!withdrawTarget || withdrawing) return;
    setWithdrawing(true);
    setActionError(null);
    setSuccessMessage('');

    try {
      const updated = await withdrawApplication(withdrawTarget._id);
      setApplications((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setSuccessMessage('Application withdrawn successfully.');
      setWithdrawTarget(null);
    } catch (err) {
      setActionError({
        message: err?.message || 'Failed to withdraw application.',
        details: err?.details || [],
      });
      setWithdrawTarget(null);
    } finally {
      setWithdrawing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Applications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track the status of every job you have applied to.
          </p>
        </div>
        <Link
          to="/jobs"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Find More Jobs
        </Link>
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
          title="Could not withdraw application"
          message={actionError.message}
          details={actionError.details}
        />
      )}

      {loading ? (
        <SkeletonLoader variant="table" count={4} />
      ) : error ? (
        <ErrorMessage
          title="Unable to load applications"
          message={error.message}
          details={error.details}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="You haven't applied to any jobs yet. Browse open roles to get started."
          actionLabel="Browse Open Jobs"
          onAction={() => navigate('/jobs')}
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const canWithdraw = !['Withdrawn', 'Accepted'].includes(app.status);
            return (
              <article
                key={app._id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      {app.jobId ? (
                        <Link
                          to={`/jobs/${app.jobId._id}`}
                          className="hover:text-indigo-600"
                        >
                          {app.jobId.title}
                        </Link>
                      ) : (
                        'Job Unavailable'
                      )}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {app.jobId ? `${app.jobId.company} · ${app.jobId.location}` : 'Removed listing'}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                {app.coverLetter && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                    {app.coverLetter}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-4">
                    <span>Applied: {String(app.createdAt).slice(0, 10)}</span>
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      View Submitted Resume ↗
                    </a>
                  </div>

                  {canWithdraw && (
                    <button
                      type="button"
                      onClick={() => setWithdrawTarget(app)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Withdraw Application
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(withdrawTarget)}
        title="Withdraw Application"
        description={
          withdrawTarget?.jobId
            ? `Are you sure you want to withdraw your application for "${withdrawTarget.jobId.title}"?`
            : 'Are you sure you want to withdraw this application?'
        }
        confirmLabel="Withdraw"
        loading={withdrawing}
        onConfirm={handleConfirmWithdraw}
        onCancel={() => {
          if (!withdrawing) setWithdrawTarget(null);
        }}
      />
    </div>
  );
}

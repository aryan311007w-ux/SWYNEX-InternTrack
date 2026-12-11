import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { deleteJob, getMyJobs, updateJob } from '../services/jobService.js';

export default function RecruiterDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    openJobs: 0,
    closedJobs: 0,
    totalApplications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(
    () => location.state?.successMessage || ''
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    async function loadRecruiterJobs() {
      try {
        const result = await getMyJobs(controller.signal);
        setJobs(result.jobs);
        setStats(result.stats);
      } catch (err) {
        if (err?.isAborted) return;
        setLoadError({
          message: err?.message || 'Unable to load your job listings.',
          details: err?.details || [],
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRecruiterJobs();
    return () => controller.abort();
  }, [reloadKey]);

  async function handleToggleStatus(job) {
    if (statusUpdatingId) return;
    const nextStatus = job.status === 'Open' ? 'Closed' : 'Open';
    setStatusUpdatingId(job._id);
    setActionError(null);
    setSuccessMessage('');

    try {
      const updated = await updateJob(
        job._id,
        { status: nextStatus },
        { method: 'PATCH' }
      );
      setJobs((prev) =>
        prev.map((item) =>
          item._id === updated._id ? { ...updated, applicationCount: item.applicationCount } : item
        )
      );
      setStats((prev) => ({
        ...prev,
        openJobs: prev.openJobs + (nextStatus === 'Open' ? 1 : -1),
        closedJobs: prev.closedJobs + (nextStatus === 'Closed' ? 1 : -1),
      }));
      setSuccessMessage(`Marked "${updated.title}" as ${updated.status}.`);
    } catch (err) {
      setActionError({
        message: err?.message || 'Failed to update job status.',
        details: err?.details || [],
      });
    } finally {
      setStatusUpdatingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setActionError(null);
    setSuccessMessage('');

    try {
      await deleteJob(deleteTarget._id);
      setJobs((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setStats((prev) => ({
        totalJobs: Math.max(0, prev.totalJobs - 1),
        openJobs:
          deleteTarget.status === 'Open' ? Math.max(0, prev.openJobs - 1) : prev.openJobs,
        closedJobs:
          deleteTarget.status === 'Closed'
            ? Math.max(0, prev.closedJobs - 1)
            : prev.closedJobs,
        totalApplications: Math.max(
          0,
          prev.totalApplications - (deleteTarget.applicationCount || 0)
        ),
      }));
      setSuccessMessage(`Deleted "${deleteTarget.title}" successfully.`);
      setDeleteTarget(null);
    } catch (err) {
      setActionError({
        message: err?.message || 'Failed to delete job listing.',
        details: err?.details || [],
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Recruiter Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-medium text-slate-900">{user?.name}</span>. Manage your job postings and review applicants.
          </p>
        </div>

        <Link
          to="/recruiter/jobs/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
        >
          + Create Job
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
          title="Action failed"
          message={actionError.message}
          details={actionError.details}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Jobs" value={stats.totalJobs} hint="Created by you" />
        <StatCard label="Open Jobs" value={stats.openJobs} hint="Accepting applications" />
        <StatCard label="Closed Jobs" value={stats.closedJobs} hint="Marked closed" />
        <StatCard label="Total Applications" value={stats.totalApplications} hint="Across your jobs" />
      </div>

      {loading ? (
        <SkeletonLoader variant="table" count={4} />
      ) : loadError ? (
        <ErrorMessage
          title="Unable to load your job listings"
          message={loadError.message}
          details={loadError.details}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job listings yet"
          description="Create your first job posting to start receiving candidate applications."
          actionLabel="+ Create Job"
          onAction={() => navigate('/recruiter/jobs/new')}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Your Job Listings
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Role &amp; Company</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Applicants</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => {
                  const isToggling = statusUpdatingId === job._id;
                  const isOpen = job.status === 'Open';
                  return (
                    <tr key={job._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="font-medium text-slate-900 hover:text-indigo-600"
                        >
                          {job.title}
                        </Link>
                        <div className="text-xs text-slate-500">
                          {job.company} · {job.location}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{job.jobType}</td>
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/recruiter/jobs/${job._id}/applications`}
                          className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          View ({job.applicationCount || 0})
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isOpen
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => handleToggleStatus(job)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                          >
                            {isToggling ? (
                              <LoadingSpinner size="sm" label="" />
                            ) : isOpen ? (
                              'Close'
                            ) : (
                              'Reopen'
                            )}
                          </button>
                          <Link
                            to={`/recruiter/jobs/${job._id}/edit`}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(job)}
                            className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Job Listing"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}" at ${deleteTarget.company}? All associated applications will also be removed.`
            : ''
        }
        confirmLabel="Delete Job"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}

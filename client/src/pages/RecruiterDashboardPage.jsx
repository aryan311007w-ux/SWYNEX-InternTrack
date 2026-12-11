import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import JobForm from '../components/JobForm.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createJob, deleteJob, getJobs, updateJob } from '../services/jobService.js';

export default function RecruiterDashboardPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    async function loadAllJobs() {
      try {
        const result = await getJobs({ limit: 100 }, controller.signal);
        setJobs(result.jobs);
      } catch (err) {
        if (err?.isAborted) return;
        setLoadError({
          message: err?.message || 'Unable to load job listings.',
          details: err?.details || [],
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadAllJobs();
    return () => controller.abort();
  }, [reloadKey]);

  const stats = useMemo(() => {
    const total = jobs.length;
    const open = jobs.filter((job) => job.status === 'Open').length;
    const closed = jobs.filter((job) => job.status === 'Closed').length;
    return { total, open, closed };
  }, [jobs]);

  const openCreateForm = useCallback(() => {
    setEditingJob(null);
    setFormError(null);
    setActionError(null);
    setSuccessMessage('');
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((job) => {
    setEditingJob(job);
    setFormError(null);
    setActionError(null);
    setSuccessMessage('');
    setFormOpen(true);
  }, []);

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setFormError(null);
    setSuccessMessage('');

    try {
      if (editingJob?._id) {
        const updated = await updateJob(editingJob._id, payload, { method: 'PUT' });
        setJobs((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setSuccessMessage(`Updated "${updated.title}" successfully.`);
      } else {
        const created = await createJob(payload);
        setJobs((prev) => [created, ...prev]);
        setSuccessMessage(`Created "${created.title}" successfully.`);
      }
      setFormOpen(false);
      setEditingJob(null);
    } catch (err) {
      setFormError({
        message: err?.message || 'Failed to save job listing.',
        details: err?.details || [],
      });
    } finally {
      setSubmitting(false);
    }
  }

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
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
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
            Signed in as <span className="font-medium text-slate-900">{user?.name}</span>. Create, edit, toggle, and delete job listings.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
        >
          + Create Job
        </button>
      </div>

      {user?.role !== 'recruiter' && (
        <div className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-xs text-slate-700">
          Note: Your account role is <span className="font-semibold capitalize">{user?.role}</span>. The current backend API allows any authenticated user to manage jobs; strict recruiter-only role enforcement is planned for a later phase.
        </div>
      )}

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

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Jobs" value={stats.total} hint="In database" />
        <StatCard label="Open Jobs" value={stats.open} hint="Accepting visibility" />
        <StatCard label="Closed Jobs" value={stats.closed} hint="Marked closed" />
      </div>

      {formOpen && (
        <section className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {editingJob ? `Edit Job: ${editingJob.title}` : 'Create New Job Listing'}
            </h2>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setFormOpen(false);
                setEditingJob(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          <JobForm
            initialJob={editingJob}
            submitting={submitting}
            serverError={formError}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setFormOpen(false);
              setEditingJob(null);
            }}
          />
        </section>
      )}

      {loading ? (
        <SkeletonLoader variant="table" count={4} />
      ) : loadError ? (
        <ErrorMessage
          title="Unable to load job listings"
          message={loadError.message}
          details={loadError.details}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job listings yet"
          description="Create your first job posting to make it visible on the Jobs board."
          actionLabel="+ Create Job"
          onAction={openCreateForm}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Managed Job Listings
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Role &amp; Company</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Salary</th>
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
                      <td className="px-5 py-3.5 text-slate-600">
                        {typeof job.salary === 'number' ? job.salary.toLocaleString() : '0'}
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
                          <button
                            type="button"
                            onClick={() => openEditForm(job)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                          >
                            Edit
                          </button>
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
            ? `Are you sure you want to permanently delete "${deleteTarget.title}" at ${deleteTarget.company}? This action cannot be undone.`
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

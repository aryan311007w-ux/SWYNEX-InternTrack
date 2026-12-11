import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getMyApplications } from '../services/applicationService.js';
import { getJobs } from '../services/jobService.js';

export default function CandidateDashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [openJobsCount, setOpenJobsCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    async function loadDashboard() {
      try {
        const [apps, jobsRes] = await Promise.all([
          getMyApplications(controller.signal),
          getJobs({ status: 'Open', limit: 1 }, controller.signal),
        ]);
        setApplications(apps);
        setOpenJobsCount(jobsRes.pagination.totalItems);
      } catch (err) {
        if (err?.isAborted) return;
        setError({
          message: err?.message || 'Unable to load candidate dashboard.',
          details: err?.details || [],
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [reloadKey]);

  const stats = useMemo(() => {
    const total = applications.length;
    const active = applications.filter((a) =>
      ['Pending', 'Reviewed', 'Shortlisted'].includes(a.status)
    ).length;
    const accepted = applications.filter((a) => a.status === 'Accepted').length;
    return { total, active, accepted };
  }, [applications]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Candidate Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Welcome back, <span className="font-medium text-slate-900">{user?.name}</span> ({user?.email}).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/candidate/applications"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            My Applications
          </Link>
          <Link
            to="/jobs"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Browse Open Jobs
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applications" value={stats.total} hint="Submitted by you" />
        <StatCard label="In Progress" value={stats.active} hint="Pending, Reviewed, Shortlisted" />
        <StatCard label="Accepted" value={stats.accepted} hint="Offers received" />
        <StatCard
          label="Open Jobs"
          value={openJobsCount !== null ? openJobsCount : '—'}
          hint="Live openings"
        />
      </div>

      {loading ? (
        <SkeletonLoader variant="table" count={3} />
      ) : error ? (
        <ErrorMessage
          title="Unable to load applications"
          message={error.message}
          details={error.details}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications submitted yet"
          description="Explore open job opportunities and submit your first application."
          actionLabel="Browse Jobs"
          onAction={() => {
            window.location.assign('/jobs');
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Applications
            </h2>
            <Link
              to="/candidate/applications"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Manage all →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Applied</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.slice(0, 5).map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {app.jobId ? (
                        <Link to={`/jobs/${app.jobId._id}`} className="hover:text-indigo-600">
                          {app.jobId.title}
                        </Link>
                      ) : (
                        'Job Unavailable'
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {app.jobId ? `${app.jobId.company} · ${app.jobId.location}` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {String(app.createdAt).slice(0, 10)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

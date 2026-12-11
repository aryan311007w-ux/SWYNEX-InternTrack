import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { MOCK_CANDIDATE_APPLICATIONS } from '../data/mockData.js';
import { getJobs } from '../services/jobService.js';

export default function CandidateDashboardPage() {
  const { user } = useAuth();
  const [openJobsCount, setOpenJobsCount] = useState(null);
  const [jobsError, setJobsError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadOpenCount() {
      try {
        const result = await getJobs({ status: 'Open', limit: 1 }, controller.signal);
        setOpenJobsCount(result.pagination.totalItems);
        setJobsError('');
      } catch (err) {
        if (!err?.isAborted) {
          setJobsError(err?.message || 'Could not fetch open job count.');
        }
      }
    }

    loadOpenCount();
    return () => controller.abort();
  }, []);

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
        <Link
          to="/jobs"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Browse Open Jobs
        </Link>
      </div>

      {jobsError && <ErrorMessage title="Live job count unavailable" message={jobsError} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Open Jobs Available"
          value={openJobsCount !== null ? openJobsCount : '—'}
          hint="Live count from GET /api/jobs"
        />
        <StatCard
          label="Account Role"
          value={user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Candidate'}
          hint="Authenticated via JWT"
        />
        <StatCard
          label="Applications API"
          value="Planned"
          hint="Backend endpoints in Task 4 / next phase"
        />
      </div>

      <MockDataBanner
        screenName="Application History Preview"
        badge="Mock Preview"
        message="Backend application endpoints (/api/applications/me) are not yet implemented. The table below displays sample mock data."
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Sample Application History (Mock Preview)
          </h2>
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
              {MOCK_CANDIDATE_APPLICATIONS.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {app.jobTitle}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {app.company} · {app.location}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">{app.appliedAt}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={app.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

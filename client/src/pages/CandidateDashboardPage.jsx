import MockDataBanner from '../components/MockDataBanner.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { MOCK_CANDIDATE_APPLICATIONS } from '../data/mockData.js';

export default function CandidateDashboardPage() {
  const total = MOCK_CANDIDATE_APPLICATIONS.length;
  const underReview = MOCK_CANDIDATE_APPLICATIONS.filter(
    (app) => app.status === 'Under Review'
  ).length;
  const shortlisted = MOCK_CANDIDATE_APPLICATIONS.filter(
    (app) => app.status === 'Shortlisted'
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Candidate Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track submitted applications and monitor your hiring stages.
        </p>
      </div>

      <MockDataBanner screenName="Candidate Dashboard" />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Applications" value={total} hint="Across active roles" />
        <StatCard label="Under Review" value={underReview} hint="Recruiter reviewing" />
        <StatCard label="Shortlisted" value={shortlisted} hint="Selected for next round" />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Applications (Mock Preview)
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

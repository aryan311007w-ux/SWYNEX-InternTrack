import MockDataBanner from '../components/MockDataBanner.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { MOCK_JOBS, MOCK_RECRUITER_APPLICANTS } from '../data/mockData.js';

export default function RecruiterDashboardPage() {
  const activeJobs = MOCK_JOBS.filter((job) => job.isActive).length;
  const totalApplicants = MOCK_RECRUITER_APPLICANTS.length;
  const shortlistedCount = MOCK_RECRUITER_APPLICANTS.filter(
    (item) => item.status === 'Shortlisted'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Recruiter Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage published listings and review candidate applications.
          </p>
        </div>
        <span className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-500">
          + New Job (Scheduled in Task 3)
        </span>
      </div>

      <MockDataBanner screenName="Recruiter Dashboard" />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active Listings" value={activeJobs} hint="Visible to candidates" />
        <StatCard label="Sample Applicants" value={totalApplicants} hint="Across posted roles" />
        <StatCard label="Shortlisted" value={shortlistedCount} hint="Ready for interview" />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Applicant Pipeline (Mock Preview)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Candidate</th>
                <th className="px-5 py-3">Applied Role</th>
                <th className="px-5 py-3">Submitted</th>
                <th className="px-5 py-3">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_RECRUITER_APPLICANTS.map((applicant) => (
                <tr key={applicant.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-slate-900">
                      {applicant.candidateName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {applicant.candidateEmail}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{applicant.jobTitle}</td>
                  <td className="px-5 py-3.5 text-slate-500">{applicant.appliedAt}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={applicant.status} />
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

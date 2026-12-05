import { useMemo, useState } from 'react';
import JobCard from '../components/JobCard.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import { MOCK_JOBS } from '../data/mockData.js';

export default function JobsPage() {
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [selectedJob, setSelectedJob] = useState(null);

  const locations = useMemo(
    () => ['All', ...new Set(MOCK_JOBS.map((job) => job.location))],
    []
  );

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return MOCK_JOBS.filter((job) => {
      const matchesLocation =
        locationFilter === 'All' || job.location === locationFilter;
      const matchesQuery =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.skills.some((skill) => skill.toLowerCase().includes(query));
      return matchesLocation && matchesQuery;
    });
  }, [search, locationFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Open Opportunities
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search and filter available internships and entry-level roles.
        </p>
      </div>

      <MockDataBanner screenName="Jobs Listing" />

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by role, company, or skill (e.g. React)..."
          className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No matching mock jobs found. Try clearing your filter.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              actionLabel="Preview Details"
              onAction={setSelectedJob}
            />
          ))}
        </div>
      )}

      {selectedJob && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {selectedJob.title}
                </h2>
                <p className="text-sm text-slate-600">
                  {selectedJob.company} · {selectedJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {selectedJob.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedJob.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              Task 1 Preview: Live application submission (`POST /api/jobs/:id/applications`) will be wired in Task 3.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import JobCard from '../components/JobCard.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import { MOCK_JOBS } from '../data/mockData.js';
import { fetchJobs } from '../services/api.js';

const JOB_TYPE_OPTIONS = ['All', 'Full-time', 'Part-time', 'Internship'];
const STATUS_OPTIONS = ['All', 'Open', 'Closed'];

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [dataSource, setDataSource] = useState('loading'); // 'loading' | 'api' | 'mock'
  const [apiNotice, setApiNotice] = useState('');
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadJobs() {
      try {
        const apiJobs = await fetchJobs();
        if (!active) return;
        setJobs(apiJobs);
        setDataSource('api');
        setApiNotice('');
      } catch (err) {
        if (!active) return;
        setJobs(MOCK_JOBS);
        setDataSource('mock');
        setApiNotice(err?.message || 'Backend API or MongoDB is unreachable');
      }
    }

    loadJobs();
    return () => {
      active = false;
    };
  }, []);

  const locations = useMemo(
    () => ['All', ...new Set(jobs.map((job) => job.location).filter(Boolean))],
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const tags = job.requirements?.length ? job.requirements : job.skills || [];
      const jobStatus = job.status || (job.isActive ? 'Open' : 'Closed');

      const matchesLocation =
        locationFilter === 'All' || job.location === locationFilter;
      const matchesJobType =
        jobTypeFilter === 'All' || job.jobType === jobTypeFilter;
      const matchesStatus =
        statusFilter === 'All' || jobStatus === statusFilter;
      const matchesQuery =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        tags.some((item) => item.toLowerCase().includes(query));

      return matchesLocation && matchesJobType && matchesStatus && matchesQuery;
    });
  }, [jobs, search, locationFilter, jobTypeFilter, statusFilter]);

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

      {dataSource === 'api' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
          <div>
            <span className="font-semibold">Live Backend Connected:</span> Showing jobs fetched from Express + MongoDB (`GET /api/jobs`).
          </div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800">
            Live API
          </span>
        </div>
      )}

      {dataSource === 'mock' && (
        <MockDataBanner
          screenName="Jobs Listing"
          badge="Mock Fallback"
          message={`Backend API / MongoDB unavailable (${apiNotice}). Displaying fallback mock jobs so the UI stays functional.`}
        />
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by role, company, or requirement..."
          className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          aria-label="Filter by location"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc === 'All' ? 'All Locations' : loc}
            </option>
          ))}
        </select>
        <select
          value={jobTypeFilter}
          onChange={(e) => setJobTypeFilter(e.target.value)}
          aria-label="Filter by job type"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          {JOB_TYPE_OPTIONS.map((type) => (
            <option key={type} value={type}>
              {type === 'All' ? 'All Types' : type}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status === 'All' ? 'All Statuses' : status}
            </option>
          ))}
        </select>
      </div>

      {dataSource === 'loading' ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading job listings from API...
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {jobs.length === 0
            ? 'No jobs found in the database yet.'
            : 'No matching jobs found. Try clearing your filters.'}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredJobs.map((job) => (
            <JobCard
              key={job._id || job.id}
              job={job}
              actionLabel="View Details"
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
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
              {selectedJob.jobType && (
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                  {selectedJob.jobType}
                </span>
              )}
              {typeof selectedJob.salary === 'number' && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                  Salary: {selectedJob.salary.toLocaleString()}
                </span>
              )}
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                {selectedJob.status || (selectedJob.isActive ? 'Open' : 'Closed')}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {selectedJob.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(selectedJob.requirements?.length
                ? selectedJob.requirements
                : selectedJob.skills || []
              ).map((item) => (
                <span
                  key={item}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              Candidate application submission (`POST /api/jobs/:id/applications`) is scheduled for Task 3.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

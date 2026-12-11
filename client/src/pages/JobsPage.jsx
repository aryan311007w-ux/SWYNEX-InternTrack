import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import JobCard from '../components/JobCard.jsx';
import MockDataBanner from '../components/MockDataBanner.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import { MOCK_JOBS } from '../data/mockData.js';
import { getJobs } from '../services/jobService.js';

const JOB_TYPE_OPTIONS = ['All', 'Full-time', 'Part-time', 'Internship'];
const STATUS_OPTIONS = ['All', 'Open', 'Closed'];
const PAGE_SIZE = 6;

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useMockFallback, setUseMockFallback] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (useMockFallback) return;

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    async function loadJobs() {
      try {
        const result = await getJobs(
          {
            search: searchQuery,
            location: locationFilter.trim() || undefined,
            jobType: jobTypeFilter,
            status: statusFilter,
            page,
            limit: PAGE_SIZE,
          },
          controller.signal
        );
        setJobs(result.jobs);
        setPagination(result.pagination);
      } catch (err) {
        if (err?.isAborted) return;
        setError({
          message: err?.message || 'Unable to load jobs from the backend API.',
          details: err?.details || [],
        });
        setJobs([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadJobs();
    return () => controller.abort();
  }, [searchQuery, locationFilter, jobTypeFilter, statusFilter, page, reloadKey, useMockFallback]);

  const displayedJobs = useMemo(() => {
    if (!useMockFallback) return jobs;
    const query = searchQuery.toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    return MOCK_JOBS.filter((job) => {
      const tags = job.requirements?.length ? job.requirements : job.skills || [];
      const jobStatus = job.status || (job.isActive ? 'Open' : 'Closed');
      const matchesLoc = !loc || job.location.toLowerCase().includes(loc);
      const matchesType = jobTypeFilter === 'All' || job.jobType === jobTypeFilter;
      const matchesStatus = statusFilter === 'All' || jobStatus === statusFilter;
      const matchesQuery =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        tags.some((item) => item.toLowerCase().includes(query));
      return matchesLoc && matchesType && matchesStatus && matchesQuery;
    });
  }, [useMockFallback, jobs, searchQuery, locationFilter, jobTypeFilter, statusFilter]);

  function clearFilters() {
    setSearchInput('');
    setSearchQuery('');
    setLocationFilter('');
    setJobTypeFilter('All');
    setStatusFilter('All');
    setPage(1);
  }

  const hasActiveFilters = Boolean(
    searchQuery || locationFilter.trim() || jobTypeFilter !== 'All' || statusFilter !== 'All'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Open Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse live job postings, filter by type or location, and inspect full details.
          </p>
        </div>
        {!useMockFallback && !error && !loading && (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            {pagination.totalItems} {pagination.totalItems === 1 ? 'job' : 'jobs'} found
          </span>
        )}
      </div>

      {useMockFallback && (
        <MockDataBanner
          screenName="Jobs Demo Fallback"
          badge="Demo Mock Data"
          message="Showing local mock data for preview because the live backend/MongoDB was unavailable."
        />
      )}

      {useMockFallback && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setUseMockFallback(false);
              setReloadKey((k) => k + 1);
            }}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Reconnect to live API →
          </button>
        </div>
      )}

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          aria-label="Search jobs"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search title, company, or skill..."
          className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <input
          type="text"
          aria-label="Filter by location"
          value={locationFilter}
          onChange={(e) => {
            setLocationFilter(e.target.value);
            setPage(1);
          }}
          placeholder="Location (e.g. Remote, Bengaluru)"
          className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={jobTypeFilter}
          onChange={(e) => {
            setJobTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by job type"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          {JOB_TYPE_OPTIONS.map((type) => (
            <option key={type} value={type}>
              {type === 'All' ? 'All Job Types' : type}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st === 'All' ? 'All Statuses' : st}
            </option>
          ))}
        </select>
      </div>

      {loading && !useMockFallback ? (
        <SkeletonLoader variant="cards" count={4} />
      ) : error && !useMockFallback ? (
        <div className="space-y-3">
          <ErrorMessage
            title="Could not fetch jobs"
            message={error.message}
            details={error.details}
            onRetry={() => setReloadKey((k) => k + 1)}
          />
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
            <span>Want to preview the interface offline?</span>
            <button
              type="button"
              onClick={() => setUseMockFallback(true)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              Load Demo Mock Data
            </button>
          </div>
        </div>
      ) : displayedJobs.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching jobs found' : 'No jobs available'}
          description={
            hasActiveFilters
              ? 'Try adjusting or clearing your search and filter criteria.'
              : 'There are currently no job listings in the database.'
          }
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={hasActiveFilters ? clearFilters : undefined}
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {displayedJobs.map((job) => (
              <JobCard
                key={job._id || job.id}
                job={job}
                to={`/jobs/${job._id || job.id}`}
                actionLabel="View Details"
              />
            ))}
          </div>

          {!useMockFallback && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

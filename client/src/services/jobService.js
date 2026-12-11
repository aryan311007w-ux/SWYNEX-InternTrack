import { apiRequest } from './api.js';

/**
 * Fetch paginated and filtered public jobs from GET /api/jobs.
 */
export async function getJobs(params = {}, signal) {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.location && params.location !== 'All') query.set('location', params.location);
  if (params.jobType && params.jobType !== 'All') query.set('jobType', params.jobType);
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));

  const qs = query.toString();
  const payload = await apiRequest(`/jobs${qs ? `?${qs}` : ''}`, { signal });
  return {
    jobs: Array.isArray(payload.data) ? payload.data : [],
    pagination: payload.pagination || {
      page: 1,
      limit: 20,
      totalItems: Array.isArray(payload.data) ? payload.data.length : 0,
      totalPages: 1,
    },
  };
}

/**
 * Fetch jobs owned by the authenticated recruiter from GET /api/jobs/my.
 */
export async function getMyJobs(signal) {
  const payload = await apiRequest('/jobs/my', {
    method: 'GET',
    auth: true,
    signal,
  });
  return {
    jobs: Array.isArray(payload.data) ? payload.data : [],
    stats: payload.stats || {
      totalJobs: 0,
      openJobs: 0,
      closedJobs: 0,
      totalApplications: 0,
    },
  };
}

/**
 * Fetch a single job by ID from GET /api/jobs/:id.
 */
export async function getJobById(id, signal) {
  const payload = await apiRequest(`/jobs/${encodeURIComponent(id)}`, { signal });
  return payload.data;
}

/**
 * Create a new job via POST /api/jobs (recruiter JWT required).
 */
export async function createJob(jobData) {
  const payload = await apiRequest('/jobs', {
    method: 'POST',
    auth: true,
    body: jobData,
  });
  return payload.data;
}

/**
 * Update an existing job via PUT /api/jobs/:id or PATCH /api/jobs/:id.
 */
export async function updateJob(id, jobData, { method = 'PUT' } = {}) {
  const payload = await apiRequest(`/jobs/${encodeURIComponent(id)}`, {
    method,
    auth: true,
    body: jobData,
  });
  return payload.data;
}

/**
 * Delete a job via DELETE /api/jobs/:id.
 */
export async function deleteJob(id) {
  const payload = await apiRequest(`/jobs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
  return payload.data;
}

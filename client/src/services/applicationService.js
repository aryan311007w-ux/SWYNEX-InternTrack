import { apiRequest } from './api.js';

/**
 * Submit a candidate application via POST /api/applications.
 */
export async function applyToJob({ jobId, resumeUrl, coverLetter = '' }) {
  const payload = await apiRequest('/applications', {
    method: 'POST',
    auth: true,
    body: { jobId, resumeUrl, coverLetter },
  });
  return payload.data;
}

/**
 * Fetch the authenticated candidate's submitted applications via GET /api/applications/my.
 */
export async function getMyApplications(signal) {
  const payload = await apiRequest('/applications/my', {
    method: 'GET',
    auth: true,
    signal,
  });
  return Array.isArray(payload.data) ? payload.data : [];
}

/**
 * Withdraw an application via PATCH /api/applications/:id/withdraw.
 */
export async function withdrawApplication(id) {
  const payload = await apiRequest(`/applications/${encodeURIComponent(id)}/withdraw`, {
    method: 'PATCH',
    auth: true,
  });
  return payload.data;
}

/**
 * Fetch all applications for an owned recruiter job via GET /api/jobs/:jobId/applications.
 */
export async function getJobApplications(jobId, signal) {
  const payload = await apiRequest(`/jobs/${encodeURIComponent(jobId)}/applications`, {
    method: 'GET',
    auth: true,
    signal,
  });
  return {
    job: payload.job || null,
    applications: Array.isArray(payload.data) ? payload.data : [],
  };
}

/**
 * Update an application's status via PATCH /api/applications/:id/status.
 */
export async function updateApplicationStatus(id, status) {
  const payload = await apiRequest(`/applications/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status },
  });
  return payload.data;
}

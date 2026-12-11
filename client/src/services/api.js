const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Fetch jobs from the Express + MongoDB backend API.
 * Throws if the backend or MongoDB connection is unavailable so callers can fall back cleanly.
 */
export async function fetchJobs(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.location && params.location !== 'All') query.set('location', params.location);
  if (params.jobType && params.jobType !== 'All') query.set('jobType', params.jobType);
  if (params.status && params.status !== 'All') query.set('status', params.status);

  const qs = query.toString();
  const url = `${API_BASE_URL}/jobs${qs ? `?${qs}` : ''}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    const payload = await response.json();

    if (!response.ok || !payload?.success || !Array.isArray(payload.data)) {
      throw new Error(payload?.error?.message || `API returned HTTP ${response.status}`);
    }

    return payload.data;
  } finally {
    clearTimeout(timeoutId);
  }
}

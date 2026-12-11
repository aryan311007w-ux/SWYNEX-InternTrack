const TOKEN_STORAGE_KEY = 'interntrack_token';

function resolveApiBaseUrl() {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  return env.VITE_API_URL || env.VITE_API_BASE_URL || 'http://localhost:5000/api';
}

export const API_BASE_URL = resolveApiBaseUrl().replace(/\/+$/, '');

export function getStoredToken() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredToken() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Normalized API error carrying HTTP status, error code, field details, and network flags.
 */
export class ApiError extends Error {
  constructor(
    message,
    { status = 0, code = 'UNKNOWN_ERROR', details = [], isNetworkError = false, isAborted = false } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.isNetworkError = isNetworkError;
    this.isAborted = isAborted;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

/**
 * Centralized fetch wrapper with JWT attachment, timeout/abort cancellation, and normalized errors.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    auth = false,
    signal: externalSignal,
    timeoutMs = 8000,
  } = options;

  const requestHeaders = { ...headers };
  if (body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiError('Request cancelled', { code: 'ABORTED', isAborted: true });
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
      signal: controller.signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || payload?.success === false) {
      const errorObj = payload?.error || {};
      const message =
        errorObj.message || `Request failed with status ${response.status}`;
      const code = errorObj.code || `HTTP_${response.status}`;
      const details = Array.isArray(errorObj.details) ? errorObj.details : [];

      if (response.status === 401 && auth && typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }

      throw new ApiError(message, {
        status: response.status,
        code,
        details,
      });
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      if (timedOut) {
        throw new ApiError('Request timed out. Please check if the backend server is running.', {
          code: 'TIMEOUT',
          isNetworkError: true,
        });
      }
      throw new ApiError('Request cancelled', { code: 'ABORTED', isAborted: true });
    }
    throw new ApiError(
      'Unable to reach the backend server. Please verify the API is running.',
      {
        code: 'NETWORK_ERROR',
        isNetworkError: true,
      }
    );
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

/**
 * Legacy helper preserved for compatibility; delegates to /jobs.
 */
export async function fetchJobs(params = {}, signal) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.location && params.location !== 'All') query.set('location', params.location);
  if (params.jobType && params.jobType !== 'All') query.set('jobType', params.jobType);
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));

  const qs = query.toString();
  const payload = await apiRequest(`/jobs${qs ? `?${qs}` : ''}`, { signal });
  return payload.data;
}

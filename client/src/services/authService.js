import { apiRequest, clearStoredToken, setStoredToken } from './api.js';

/**
 * Register a new candidate or recruiter account.
 */
export async function registerUser({ name, email, password, role }) {
  const payload = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password, role },
  });

  if (payload?.data?.token) {
    setStoredToken(payload.data.token);
  }
  return payload.data;
}

/**
 * Authenticate user credentials and store the returned JWT token.
 */
export async function loginUser({ email, password }) {
  const payload = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });

  if (payload?.data?.token) {
    setStoredToken(payload.data.token);
  }
  return payload.data;
}

/**
 * Retrieve the currently authenticated user's profile via GET /api/auth/me.
 */
export async function getCurrentUser(signal) {
  const payload = await apiRequest('/auth/me', {
    method: 'GET',
    auth: true,
    signal,
  });
  return payload.data;
}

/**
 * Clear persisted JWT token on logout.
 */
export function logoutUser() {
  clearStoredToken();
}

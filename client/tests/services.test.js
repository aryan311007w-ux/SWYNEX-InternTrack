import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  },
};

const {
  ApiError,
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} = await import('../src/services/api.js');
const { getCurrentUser, loginUser, logoutUser, registerUser } = await import(
  '../src/services/authService.js'
);
const { createJob, deleteJob, getJobById, getJobs, updateJob } = await import(
  '../src/services/jobService.js'
);

const originalFetch = globalThis.fetch;

function mockFetchResponse(status, jsonBody) {
  globalThis.fetch = async (url, init) => {
    mockFetchResponse.lastCall = { url, init };
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => jsonBody,
    };
  };
}

describe('Frontend API, Auth, and Job Services', () => {
  beforeEach(() => {
    store.clear();
    setUnauthorizedHandler(null);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('attaches Bearer JWT token when auth is true and handles 401 unauthorized', async () => {
    setStoredToken('jwt-abc-123');
    let unauthorizedTriggered = false;
    setUnauthorizedHandler(() => {
      unauthorizedTriggered = true;
    });

    mockFetchResponse(401, {
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Invalid token' },
    });

    await assert.rejects(
      () => apiRequest('/auth/me', { auth: true }),
      (err) => err instanceof ApiError && err.status === 401 && err.code === 'UNAUTHORIZED'
    );

    assert.equal(mockFetchResponse.lastCall.init.headers.Authorization, 'Bearer jwt-abc-123');
    assert.equal(unauthorizedTriggered, true);
  });

  it('normalizes network errors and supports AbortController cancellation', async () => {
    globalThis.fetch = async () => {
      throw new TypeError('Failed to fetch');
    };

    await assert.rejects(
      () => apiRequest('/jobs'),
      (err) => err instanceof ApiError && err.isNetworkError === true && err.code === 'NETWORK_ERROR'
    );

    const controller = new AbortController();
    controller.abort();

    await assert.rejects(
      () => apiRequest('/jobs', { signal: controller.signal }),
      (err) => err instanceof ApiError && err.isAborted === true && err.code === 'ABORTED'
    );
  });

  it('authService registers, logs in, retrieves /auth/me, and clears token on logout', async () => {
    mockFetchResponse(201, {
      success: true,
      data: {
        token: 'reg-token-1',
        user: { id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'recruiter' },
      },
    });

    const reg = await registerUser({
      name: 'Aarav',
      email: 'aarav@example.com',
      password: 'Password123!',
      role: 'recruiter',
    });
    assert.equal(reg.user.email, 'aarav@example.com');
    assert.equal(getStoredToken(), 'reg-token-1');

    logoutUser();
    assert.equal(getStoredToken(), null);

    mockFetchResponse(200, {
      success: true,
      data: {
        token: 'login-token-2',
        user: { id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'recruiter' },
      },
    });
    await loginUser({ email: 'aarav@example.com', password: 'Password123!' });
    assert.equal(getStoredToken(), 'login-token-2');

    mockFetchResponse(200, {
      success: true,
      data: { id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'recruiter' },
    });
    const me = await getCurrentUser();
    assert.equal(me.role, 'recruiter');
    clearStoredToken();
  });

  it('jobService calls /jobs CRUD endpoints with expected parameters and auth headers', async () => {
    setStoredToken('recruiter-jwt');

    mockFetchResponse(200, {
      success: true,
      data: [{ _id: 'j1', title: 'Intern' }],
      pagination: { page: 1, limit: 6, totalItems: 1, totalPages: 1 },
    });
    const listRes = await getJobs({
      search: 'React',
      jobType: 'Internship',
      status: 'Open',
      page: 1,
      limit: 6,
    });
    assert.equal(listRes.jobs.length, 1);
    assert.ok(mockFetchResponse.lastCall.url.includes('search=React'));
    assert.ok(mockFetchResponse.lastCall.url.includes('jobType=Internship'));

    mockFetchResponse(200, { success: true, data: { _id: 'j1', title: 'Intern' } });
    const single = await getJobById('j1');
    assert.equal(single._id, 'j1');

    mockFetchResponse(201, { success: true, data: { _id: 'j2', title: 'New Role' } });
    const created = await createJob({ title: 'New Role' });
    assert.equal(created._id, 'j2');
    assert.equal(mockFetchResponse.lastCall.init.method, 'POST');
    assert.equal(mockFetchResponse.lastCall.init.headers.Authorization, 'Bearer recruiter-jwt');

    mockFetchResponse(200, { success: true, data: { _id: 'j2', status: 'Closed' } });
    const patched = await updateJob('j2', { status: 'Closed' }, { method: 'PATCH' });
    assert.equal(patched.status, 'Closed');
    assert.equal(mockFetchResponse.lastCall.init.method, 'PATCH');

    mockFetchResponse(200, { success: true, data: { deletedId: 'j2' } });
    const deleted = await deleteJob('j2');
    assert.equal(deleted.deletedId, 'j2');
    assert.equal(mockFetchResponse.lastCall.init.method, 'DELETE');
  });
});

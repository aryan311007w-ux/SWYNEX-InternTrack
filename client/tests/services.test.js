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
const { createJob, deleteJob, getJobById, getJobs, getMyJobs, updateJob } = await import(
  '../src/services/jobService.js'
);
const {
  applyToJob,
  getJobApplications,
  getMyApplications,
  updateApplicationStatus,
  withdrawApplication,
} = await import('../src/services/applicationService.js');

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

describe('Frontend API, Auth, Job, and Application Services', () => {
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

  it('authService registers candidate/recruiter, logs in, retrieves /auth/me, and clears token on logout', async () => {
    mockFetchResponse(201, {
      success: true,
      data: {
        token: 'reg-token-1',
        user: { id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'candidate' },
      },
    });

    const reg = await registerUser({
      name: 'Aarav',
      email: 'aarav@example.com',
      password: 'Password123!',
      role: 'candidate',
    });
    assert.equal(reg.user.role, 'candidate');
    assert.equal(getStoredToken(), 'reg-token-1');

    logoutUser();
    assert.equal(getStoredToken(), null);

    mockFetchResponse(200, {
      success: true,
      data: {
        token: 'login-token-2',
        user: { id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'candidate' },
      },
    });
    await loginUser({ email: 'aarav@example.com', password: 'Password123!' });
    assert.equal(getStoredToken(), 'login-token-2');

    mockFetchResponse(200, {
      success: true,
      data: { id: 'u1', name: 'Aarav', email: 'aarav@example.com', role: 'candidate' },
    });
    const me = await getCurrentUser();
    assert.equal(me.email, 'aarav@example.com');
    clearStoredToken();
  });

  it('jobService calls /jobs CRUD and /jobs/my endpoints with auth headers', async () => {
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

    mockFetchResponse(200, {
      success: true,
      data: [{ _id: 'j1', title: 'Intern', applicationCount: 2 }],
      stats: { totalJobs: 1, openJobs: 1, closedJobs: 0, totalApplications: 2 },
    });
    const myRes = await getMyJobs();
    assert.equal(myRes.stats.totalApplications, 2);

    mockFetchResponse(200, { success: true, data: { _id: 'j1', title: 'Intern' } });
    const single = await getJobById('j1');
    assert.equal(single._id, 'j1');

    mockFetchResponse(201, { success: true, data: { _id: 'j2', title: 'New Role' } });
    const created = await createJob({ title: 'New Role' });
    assert.equal(created._id, 'j2');
    assert.equal(mockFetchResponse.lastCall.init.headers.Authorization, 'Bearer recruiter-jwt');

    mockFetchResponse(200, { success: true, data: { _id: 'j2', status: 'Closed' } });
    const patched = await updateJob('j2', { status: 'Closed' }, { method: 'PATCH' });
    assert.equal(patched.status, 'Closed');

    mockFetchResponse(200, { success: true, data: { deletedId: 'j2' } });
    const deleted = await deleteJob('j2');
    assert.equal(deleted.deletedId, 'j2');
  });

  it('applicationService handles apply, my applications, withdraw, job applications, and status update', async () => {
    setStoredToken('candidate-jwt');

    mockFetchResponse(201, {
      success: true,
      data: { _id: 'a1', jobId: 'j1', status: 'Pending' },
    });
    const applied = await applyToJob({
      jobId: 'j1',
      resumeUrl: 'https://example.com/cv.pdf',
      coverLetter: 'Hello',
    });
    assert.equal(applied.status, 'Pending');

    mockFetchResponse(200, { success: true, data: [{ _id: 'a1', status: 'Pending' }] });
    const myApps = await getMyApplications();
    assert.equal(myApps.length, 1);

    mockFetchResponse(200, { success: true, data: { _id: 'a1', status: 'Withdrawn' } });
    const withdrawn = await withdrawApplication('a1');
    assert.equal(withdrawn.status, 'Withdrawn');

    setStoredToken('recruiter-jwt');
    mockFetchResponse(200, {
      success: true,
      job: { _id: 'j1', title: 'Intern' },
      data: [{ _id: 'a1', status: 'Pending' }],
    });
    const jobApps = await getJobApplications('j1');
    assert.equal(jobApps.applications.length, 1);

    mockFetchResponse(200, { success: true, data: { _id: 'a1', status: 'Shortlisted' } });
    const updated = await updateApplicationStatus('a1', 'Shortlisted');
    assert.equal(updated.status, 'Shortlisted');
  });
});

import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Configure test JWT secret before importing app/env modules
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_for_automated_suite';
process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');
const { default: Job } = await import('../src/models/Job.js');
const { default: User } = await import('../src/models/User.js');

let mongoServer;
let httpServer;
let baseUrl;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('InternTrack Task 2 API & MongoDB Integration Tests', () => {
  before(async () => {
    const externalUri = process.env.TEST_MONGO_URI;
    if (externalUri) {
      await connectDatabase(externalUri);
    } else {
      mongoServer = await MongoMemoryServer.create();
      const connected = await connectDatabase(mongoServer.getUri());
      assert.equal(connected, true, 'Expected Mongoose to connect to MongoDB test instance');
    }

    await new Promise((resolve) => {
      httpServer = app.listen(0, () => {
        const { port } = httpServer.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
  });

  it('GET /api/health reports connected database status', async () => {
    const { status, body } = await request('/api/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ok');
    assert.equal(body.data.database, 'connected');
  });

  describe('Jobs CRUD & Persistence', () => {
    let createdJobId;

    it('1. POST /api/jobs creates a job with valid data and persists in MongoDB', async () => {
      const payload = {
        title: 'Backend Developer Intern',
        company: 'Swynex Labs',
        location: 'Remote',
        description: 'Build Express REST APIs and Mongoose schemas for InternTrack.',
        salary: 20000,
        jobType: 'Internship',
        requirements: ['Node.js', 'Express.js', 'MongoDB'],
        status: 'Open',
      };

      const { status, body } = await request('/api/jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      assert.equal(status, 201);
      assert.equal(body.success, true);
      assert.equal(body.data.title, payload.title);
      assert.equal(body.data.salary, 20000);
      assert.equal(body.data.jobType, 'Internship');
      assert.equal(body.data.status, 'Open');
      assert.deepEqual(body.data.requirements, ['Node.js', 'Express.js', 'MongoDB']);
      assert.ok(body.data._id);
      assert.ok(body.data.createdAt);

      createdJobId = body.data._id;

      // Verify actual persistence in MongoDB
      const persisted = await Job.findById(createdJobId);
      assert.ok(persisted, 'Expected created job to exist in MongoDB');
      assert.equal(persisted.title, payload.title);
      assert.equal(persisted.company, payload.company);
    });

    it('2. POST /api/jobs rejects missing title with 400', async () => {
      const { status, body } = await request('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          company: 'Swynex Labs',
          location: 'Remote',
          description: 'Description with sufficient length for validation.',
          salary: 15000,
          jobType: 'Internship',
        }),
      });

      assert.equal(status, 400);
      assert.equal(body.success, false);
      assert.equal(body.error.code, 'VALIDATION_ERROR');
      assert.ok(body.error.details.some((d) => d.field === 'title'));
    });

    it('3. POST /api/jobs rejects negative salary with 400', async () => {
      const { status, body } = await request('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: 'QA Intern',
          company: 'Swynex Labs',
          location: 'Remote',
          description: 'Write automated API and UI test suites.',
          salary: -500,
          jobType: 'Internship',
        }),
      });

      assert.equal(status, 400);
      assert.equal(body.success, false);
      assert.equal(body.error.code, 'VALIDATION_ERROR');
      assert.ok(body.error.details.some((d) => d.field === 'salary'));
    });

    it('4. POST /api/jobs rejects invalid jobType with 400', async () => {
      const { status, body } = await request('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: 'DevOps Engineer',
          company: 'Swynex Labs',
          location: 'Remote',
          description: 'Manage deployment pipelines and monitoring.',
          salary: 50000,
          jobType: 'Freelance',
        }),
      });

      assert.equal(status, 400);
      assert.equal(body.success, false);
      assert.equal(body.error.code, 'VALIDATION_ERROR');
      assert.ok(body.error.details.some((d) => d.field === 'jobType'));
    });

    it('POST /api/jobs rejects invalid status and malformed JSON', async () => {
      const invalidStatus = await request('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Support Engineer',
          company: 'Swynex Labs',
          location: 'Remote',
          description: 'Assist enterprise customers with onboarding.',
          salary: 30000,
          jobType: 'Full-time',
          status: 'Archived',
        }),
      });

      assert.equal(invalidStatus.status, 400);
      assert.equal(invalidStatus.body.error.code, 'VALIDATION_ERROR');

      const malformed = await request('/api/jobs', {
        method: 'POST',
        body: '{"title": "broken json"',
      });

      assert.equal(malformed.status, 400);
      assert.equal(malformed.body.error.code, 'INVALID_JSON');
    });

    it('5. GET /api/jobs returns all jobs and supports status/jobType filtering', async () => {
      await request('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Senior React Engineer',
          company: 'CloudPulse',
          location: 'Bengaluru',
          description: 'Lead frontend architecture and component library.',
          salary: 1200000,
          jobType: 'Full-time',
          status: 'Closed',
        }),
      });

      const allRes = await request('/api/jobs');
      assert.equal(allRes.status, 200);
      assert.equal(allRes.body.success, true);
      assert.equal(allRes.body.data.length, 2);

      const filteredRes = await request('/api/jobs?status=Open&jobType=Internship');
      assert.equal(filteredRes.status, 200);
      assert.equal(filteredRes.body.data.length, 1);
      assert.equal(filteredRes.body.data[0]._id, createdJobId);
    });

    it('6. GET /api/jobs/:id retrieves a single job by valid ObjectId', async () => {
      const { status, body } = await request(`/api/jobs/${createdJobId}`);
      assert.equal(status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data._id, createdJobId);
      assert.equal(body.data.title, 'Backend Developer Intern');
    });

    it('7. GET /api/jobs/:id returns 400 for invalid ObjectId format', async () => {
      const { status, body } = await request('/api/jobs/invalid-object-id');
      assert.equal(status, 400);
      assert.equal(body.success, false);
      assert.equal(body.error.code, 'INVALID_ID');
    });

    it('8. PUT /api/jobs/:id updates an existing job and persists changes in MongoDB', async () => {
      const { status, body } = await request(`/api/jobs/${createdJobId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: 'Full Stack Developer Intern',
          salary: 25000,
          status: 'Closed',
          requirements: ['Node.js', 'React', 'MongoDB'],
        }),
      });

      assert.equal(status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.title, 'Full Stack Developer Intern');
      assert.equal(body.data.salary, 25000);
      assert.equal(body.data.status, 'Closed');

      // Verify persistence in MongoDB
      const persisted = await Job.findById(createdJobId);
      assert.equal(persisted.title, 'Full Stack Developer Intern');
      assert.equal(persisted.salary, 25000);
      assert.equal(persisted.status, 'Closed');

      // Verify invalid update is rejected
      const badUpdate = await request(`/api/jobs/${createdJobId}`, {
        method: 'PUT',
        body: JSON.stringify({ salary: -10 }),
      });
      assert.equal(badUpdate.status, 400);
      assert.equal(badUpdate.body.error.code, 'VALIDATION_ERROR');
    });

    it('9. DELETE /api/jobs/:id removes an existing job from MongoDB', async () => {
      const { status, body } = await request(`/api/jobs/${createdJobId}`, {
        method: 'DELETE',
      });

      assert.equal(status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.deletedId, createdJobId);

      // Verify deletion in MongoDB
      const persisted = await Job.findById(createdJobId);
      assert.equal(persisted, null);
    });

    it('10. Requesting a nonexistent valid ObjectId returns 404', async () => {
      const nonexistentId = new mongoose.Types.ObjectId().toString();

      const getRes = await request(`/api/jobs/${nonexistentId}`);
      assert.equal(getRes.status, 404);
      assert.equal(getRes.body.error.code, 'JOB_NOT_FOUND');

      const putRes = await request(`/api/jobs/${nonexistentId}`, {
        method: 'PUT',
        body: JSON.stringify({ title: 'Updated Title' }),
      });
      assert.equal(putRes.status, 404);

      const delRes = await request(`/api/jobs/${nonexistentId}`, {
        method: 'DELETE',
      });
      assert.equal(delRes.status, 404);
    });
  });

  describe('Authentication (Secondary Priority)', () => {
    let token;

    it('registers a user with hashed password, logs in, and accesses /api/auth/me', async () => {
      const regRes = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Aarav Sharma',
          email: 'aarav@example.com',
          password: 'StrongPassword123!',
          role: 'recruiter',
        }),
      });

      assert.equal(regRes.status, 201);
      assert.equal(regRes.body.success, true);
      assert.ok(regRes.body.data.token);
      assert.equal(regRes.body.data.user.passwordHash, undefined);

      const dbUser = await User.findOne({ email: 'aarav@example.com' }).select('+passwordHash');
      assert.ok(dbUser);
      assert.notEqual(dbUser.passwordHash, 'StrongPassword123!');
      assert.ok(dbUser.passwordHash.startsWith('$2'));

      // Duplicate registration returns 409
      const dupRes = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Aarav Sharma',
          email: 'aarav@example.com',
          password: 'StrongPassword123!',
          role: 'recruiter',
        }),
      });
      assert.equal(dupRes.status, 409);

      // Login with valid credentials
      const loginRes = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'aarav@example.com',
          password: 'StrongPassword123!',
        }),
      });
      assert.equal(loginRes.status, 200);
      token = loginRes.body.data.token;

      // Login with wrong password returns 401
      const badLogin = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'aarav@example.com',
          password: 'WrongPassword!',
        }),
      });
      assert.equal(badLogin.status, 401);

      // Unauthenticated /me returns 401
      const unauthMe = await request('/api/auth/me');
      assert.equal(unauthMe.status, 401);

      // Authenticated /me returns user
      const authMe = await request('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(authMe.status, 200);
      assert.equal(authMe.body.data.email, 'aarav@example.com');
    });
  });

  describe('Disconnected Database Handling', () => {
    it('returns 503 for /api/jobs and 200 for /api/health when MongoDB is disconnected', async () => {
      await disconnectDatabase();

      const healthRes = await request('/api/health');
      assert.equal(healthRes.status, 200);
      assert.equal(healthRes.body.data.database, 'disconnected');

      const jobsRes = await request('/api/jobs');
      assert.equal(jobsRes.status, 503);
      assert.equal(jobsRes.body.error.code, 'DATABASE_UNAVAILABLE');
    });
  });
});

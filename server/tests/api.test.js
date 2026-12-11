import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_for_automated_suite';
process.env.RECRUITER_INVITE_CODE = process.env.RECRUITER_INVITE_CODE || 'SWYNEX_TEST_INVITE';
process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');
const { default: Job } = await import('../src/models/Job.js');
const { default: User } = await import('../src/models/User.js');
const { default: Application } = await import('../src/models/Application.js');

let mongoServer;
let httpServer;
let baseUrl;

async function request(path, options = {}) {
  const { headers: customHeaders = {}, ...restOptions } = options;
  const response = await fetch(`${baseUrl}${path}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...customHeaders,
    },
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('InternTrack Task 4 Full-Stack API & MongoDB Integration Tests', () => {
  let recruiter1Token;
  let recruiter2Token;
  let candidate1Token;
  let candidate2Token;
  let job1Id;
  let closedJobId;
  let application1Id;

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

  describe('Authentication & Role Security', () => {
    it('1. Candidate registration and login work with hashed password and JWT', async () => {
      const reg1 = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Aarav Candidate',
          email: 'candidate1@example.com',
          password: 'Password123!',
        }),
      });
      assert.equal(reg1.status, 201);
      assert.equal(reg1.body.data.user.role, 'candidate');
      assert.equal(reg1.body.data.user.passwordHash, undefined);
      candidate1Token = reg1.body.data.token;

      const dbUser = await User.findOne({ email: 'candidate1@example.com' }).select('+passwordHash');
      assert.ok(dbUser);
      assert.ok(dbUser.passwordHash.startsWith('$2'));

      const login1 = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'candidate1@example.com',
          password: 'Password123!',
        }),
      });
      assert.equal(login1.status, 200);
      assert.ok(login1.body.data.token);

      const me = await request('/api/auth/me', {
        headers: { Authorization: `Bearer ${candidate1Token}` },
      });
      assert.equal(me.status, 200);
      assert.equal(me.body.data.email, 'candidate1@example.com');

      const reg2 = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Meera Candidate',
          email: 'candidate2@example.com',
          password: 'Password123!',
        }),
      });
      assert.equal(reg2.status, 201);
      candidate2Token = reg2.body.data.token;
    });

    it('2. Blocks unrestricted recruiter registration and allows recruiter registration with valid inviteCode', async () => {
      const unauthRecruiter = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Sneaky User',
          email: 'sneaky@example.com',
          password: 'Password123!',
          role: 'recruiter',
        }),
      });
      assert.equal(unauthRecruiter.status, 403);
      assert.equal(unauthRecruiter.body.error.code, 'RECRUITER_REGISTRATION_RESTRICTED');

      const rec1 = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Riya Recruiter',
          email: 'recruiter1@example.com',
          password: 'Password123!',
          role: 'recruiter',
          inviteCode: process.env.RECRUITER_INVITE_CODE,
        }),
      });
      assert.equal(rec1.status, 201);
      assert.equal(rec1.body.data.user.role, 'recruiter');
      recruiter1Token = rec1.body.data.token;

      const rec2 = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Vikram Recruiter',
          email: 'recruiter2@example.com',
          password: 'Password123!',
          role: 'recruiter',
          inviteCode: process.env.RECRUITER_INVITE_CODE,
        }),
      });
      assert.equal(rec2.status, 201);
      recruiter2Token = rec2.body.data.token;
    });
  });

  describe('Jobs Authorization, Ownership & CRUD', () => {
    it('3. Unauthorized users and candidates cannot create jobs', async () => {
      const noAuth = await request('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Test Role',
          company: 'Swynex',
          location: 'Remote',
          description: 'Valid description for testing auth guard.',
          salary: 10000,
          jobType: 'Internship',
        }),
      });
      assert.equal(noAuth.status, 401);

      const candidateCreate = await request('/api/jobs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${candidate1Token}` },
        body: JSON.stringify({
          title: 'Test Role',
          company: 'Swynex',
          location: 'Remote',
          description: 'Valid description for testing role guard.',
          salary: 10000,
          jobType: 'Internship',
        }),
      });
      assert.equal(candidateCreate.status, 403);
    });

    it('Recruiter creates jobs and validates invalid inputs', async () => {
      const valid = await request('/api/jobs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({
          title: 'Backend Developer Intern',
          company: 'Swynex Labs',
          location: 'Remote',
          description: 'Build Express REST APIs and Mongoose schemas for InternTrack.',
          salary: 20000,
          jobType: 'Internship',
          requirements: ['Node.js', 'Express.js', 'MongoDB'],
          status: 'Open',
        }),
      });
      assert.equal(valid.status, 201);
      job1Id = valid.body.data._id;

      const persisted = await Job.findById(job1Id);
      assert.ok(persisted);

      const closed = await request('/api/jobs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({
          title: 'Closed Archive Role',
          company: 'Swynex Labs',
          location: 'Bengaluru',
          description: 'This role is already closed for testing.',
          salary: 50000,
          jobType: 'Full-time',
          status: 'Closed',
        }),
      });
      assert.equal(closed.status, 201);
      closedJobId = closed.body.data._id;

      // 12. Invalid inputs
      const missingTitle = await request('/api/jobs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({
          company: 'Swynex',
          location: 'Remote',
          description: 'Description without a title.',
        }),
      });
      assert.equal(missingTitle.status, 400);

      const negSalary = await request('/api/jobs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({
          title: 'QA Intern',
          company: 'Swynex',
          location: 'Remote',
          description: 'Write automated API test suites.',
          salary: -100,
          jobType: 'Internship',
        }),
      });
      assert.equal(negSalary.status, 400);

      const badType = await request('/api/jobs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({
          title: 'QA Intern',
          company: 'Swynex',
          location: 'Remote',
          description: 'Write automated API test suites.',
          salary: 1000,
          jobType: 'Contract',
        }),
      });
      assert.equal(badType.status, 400);
    });

    it('4. Recruiters cannot edit or delete another recruiter’s jobs', async () => {
      const editOther = await request(`/api/jobs/${job1Id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${recruiter2Token}` },
        body: JSON.stringify({ title: 'Hijacked Title' }),
      });
      assert.equal(editOther.status, 403);

      const deleteOther = await request(`/api/jobs/${job1Id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${recruiter2Token}` },
      });
      assert.equal(deleteOther.status, 403);
    });

    it('5. Candidate can browse and view jobs', async () => {
      const list = await request('/api/jobs?status=Open&jobType=Internship');
      assert.equal(list.status, 200);
      assert.equal(list.body.data.length, 1);
      assert.equal(list.body.data[0]._id, job1Id);

      const single = await request(`/api/jobs/${job1Id}`);
      assert.equal(single.status, 200);
      assert.equal(single.body.data.title, 'Backend Developer Intern');

      const badId = await request('/api/jobs/not-a-valid-id');
      assert.equal(badId.status, 400);
    });
  });

  describe('Applications Workflow & Ownership', () => {
    it('6 & 7. Candidate can submit an application and duplicate applications are rejected', async () => {
      const applyRes = await request('/api/applications', {
        method: 'POST',
        headers: { Authorization: `Bearer ${candidate1Token}` },
        body: JSON.stringify({
          jobId: job1Id,
          resumeUrl: 'https://example.com/resumes/aarav.pdf',
          coverLetter: 'Excited to contribute to InternTrack backend.',
        }),
      });
      assert.equal(applyRes.status, 201);
      assert.equal(applyRes.body.data.status, 'Pending');
      application1Id = applyRes.body.data._id;

      const persisted = await Application.findById(application1Id);
      assert.ok(persisted);

      // Duplicate application -> 409
      const dupRes = await request('/api/applications', {
        method: 'POST',
        headers: { Authorization: `Bearer ${candidate1Token}` },
        body: JSON.stringify({
          jobId: job1Id,
          resumeUrl: 'https://example.com/resumes/aarav.pdf',
        }),
      });
      assert.equal(dupRes.status, 409);
      assert.equal(dupRes.body.error.code, 'DUPLICATE_APPLICATION');

      // Closed job -> 400
      const closedRes = await request('/api/applications', {
        method: 'POST',
        headers: { Authorization: `Bearer ${candidate1Token}` },
        body: JSON.stringify({
          jobId: closedJobId,
          resumeUrl: 'https://example.com/resumes/aarav.pdf',
        }),
      });
      assert.equal(closedRes.status, 400);
      assert.equal(closedRes.body.error.code, 'JOB_CLOSED');

      // Invalid resumeUrl -> 400
      const badUrl = await request('/api/applications', {
        method: 'POST',
        headers: { Authorization: `Bearer ${candidate2Token}` },
        body: JSON.stringify({
          jobId: job1Id,
          resumeUrl: 'javascript:alert(1)',
        }),
      });
      assert.equal(badUrl.status, 400);
    });

    it('8 & 9. Candidate can view own applications, cannot view another candidate’s private applications', async () => {
      const myApps = await request('/api/applications/my', {
        headers: { Authorization: `Bearer ${candidate1Token}` },
      });
      assert.equal(myApps.status, 200);
      assert.equal(myApps.body.data.length, 1);
      assert.equal(myApps.body.data[0]._id, application1Id);

      const ownSingle = await request(`/api/applications/${application1Id}`, {
        headers: { Authorization: `Bearer ${candidate1Token}` },
      });
      assert.equal(ownSingle.status, 200);

      const otherCandidateSingle = await request(`/api/applications/${application1Id}`, {
        headers: { Authorization: `Bearer ${candidate2Token}` },
      });
      assert.equal(otherCandidateSingle.status, 403);
    });

    it('10 & 11. Recruiter can view applications for own jobs and update status; other recruiter is blocked', async () => {
      const otherRecruiterView = await request(`/api/jobs/${job1Id}/applications`, {
        headers: { Authorization: `Bearer ${recruiter2Token}` },
      });
      assert.equal(otherRecruiterView.status, 403);

      const ownerView = await request(`/api/jobs/${job1Id}/applications`, {
        headers: { Authorization: `Bearer ${recruiter1Token}` },
      });
      assert.equal(ownerView.status, 200);
      assert.equal(ownerView.body.data.length, 1);
      assert.equal(ownerView.body.data[0].candidateId.email, 'candidate1@example.com');

      const otherStatusUpdate = await request(`/api/applications/${application1Id}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${recruiter2Token}` },
        body: JSON.stringify({ status: 'Shortlisted' }),
      });
      assert.equal(otherStatusUpdate.status, 403);

      const badStatus = await request(`/api/applications/${application1Id}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({ status: 'InvalidStage' }),
      });
      assert.equal(badStatus.status, 400);

      const validUpdate = await request(`/api/applications/${application1Id}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({ status: 'Shortlisted' }),
      });
      assert.equal(validUpdate.status, 200);
      assert.equal(validUpdate.body.data.status, 'Shortlisted');

      const persisted = await Application.findById(application1Id);
      assert.equal(persisted.status, 'Shortlisted');

      // Recruiter /jobs/my stats check
      const myJobs = await request('/api/jobs/my', {
        headers: { Authorization: `Bearer ${recruiter1Token}` },
      });
      assert.equal(myJobs.status, 200);
      assert.equal(myJobs.body.stats.totalJobs, 2);
      assert.equal(myJobs.body.stats.openJobs, 1);
      assert.equal(myJobs.body.stats.totalApplications, 1);
    });

    it('Candidate can withdraw their own application', async () => {
      const withdrawOther = await request(`/api/applications/${application1Id}/withdraw`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${candidate2Token}` },
      });
      assert.equal(withdrawOther.status, 403);

      const withdrawOwn = await request(`/api/applications/${application1Id}/withdraw`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${candidate1Token}` },
      });
      assert.equal(withdrawOwn.status, 200);
      assert.equal(withdrawOwn.body.data.status, 'Withdrawn');
    });

    it('Owner recruiter can update and delete their own job (and cascade applications)', async () => {
      const updateOwn = await request(`/api/jobs/${job1Id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
        body: JSON.stringify({ title: 'Senior Backend Intern', salary: 25000 }),
      });
      assert.equal(updateOwn.status, 200);
      assert.equal(updateOwn.body.data.title, 'Senior Backend Intern');

      const deleteOwn = await request(`/api/jobs/${job1Id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${recruiter1Token}` },
      });
      assert.equal(deleteOwn.status, 200);
      assert.equal(await Job.findById(job1Id), null);
      assert.equal(await Application.findById(application1Id), null);
    });
  });

  describe('Disconnected Database Handling', () => {
    it('13. Returns 503 for DB endpoints and 200 for /api/health when MongoDB is disconnected', async () => {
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

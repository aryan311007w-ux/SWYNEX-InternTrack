import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import { notImplementedYet } from '../middleware/authPlaceholder.js';

const router = Router();

// Active Task 1 endpoint
router.use('/health', healthRoutes);

// Planned Task 2 endpoints (documented in docs/architecture.md and docs/api-spec.yaml)
router.post('/auth/register', notImplementedYet('POST /api/auth/register'));
router.post('/auth/login', notImplementedYet('POST /api/auth/login'));
router.get('/auth/me', notImplementedYet('GET /api/auth/me'));

router.get('/jobs', notImplementedYet('GET /api/jobs'));
router.get('/jobs/:id', notImplementedYet('GET /api/jobs/:id'));
router.post('/jobs', notImplementedYet('POST /api/jobs'));
router.patch('/jobs/:id', notImplementedYet('PATCH /api/jobs/:id'));
router.delete('/jobs/:id', notImplementedYet('DELETE /api/jobs/:id'));

router.post('/jobs/:id/applications', notImplementedYet('POST /api/jobs/:id/applications'));
router.get('/applications/me', notImplementedYet('GET /api/applications/me'));
router.get('/jobs/:id/applications', notImplementedYet('GET /api/jobs/:id/applications'));
router.patch('/applications/:id/status', notImplementedYet('PATCH /api/applications/:id/status'));

export default router;

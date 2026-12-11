import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import jobRoutes from './jobRoutes.js';
import authRoutes from './authRoutes.js';
import { notImplementedYet } from '../middleware/authPlaceholder.js';

const router = Router();

// Active endpoints (Task 1 & Task 2)
router.use('/health', healthRoutes);
router.use('/jobs', jobRoutes);
router.use('/auth', authRoutes);

// Planned Application workflow endpoints (scheduled for Task 3 / full application pipeline)
router.post('/jobs/:id/applications', notImplementedYet('POST /api/jobs/:id/applications'));
router.get('/applications/me', notImplementedYet('GET /api/applications/me'));
router.get('/jobs/:id/applications', notImplementedYet('GET /api/jobs/:id/applications'));
router.patch('/applications/:id/status', notImplementedYet('PATCH /api/applications/:id/status'));

export default router;

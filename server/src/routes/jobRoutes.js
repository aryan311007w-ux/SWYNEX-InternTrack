import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  getMyJobs,
  updateJob,
} from '../controllers/jobController.js';
import { getApplicationsForJob } from '../controllers/applicationController.js';
import { authorizeRole, protect } from '../middleware/authMiddleware.js';
import { requireDatabase } from '../middleware/requireDatabase.js';

const router = Router();

router.use(requireDatabase);

// Public browsing
router.get('/', getAllJobs);

// Recruiter-only job management (note: /my must precede /:id)
router.get('/my', protect, authorizeRole('recruiter'), getMyJobs);
router.post('/', protect, authorizeRole('recruiter'), createJob);

router.get('/:id', getJobById);
router.put('/:id', protect, authorizeRole('recruiter'), updateJob);
router.patch('/:id', protect, authorizeRole('recruiter'), updateJob);
router.delete('/:id', protect, authorizeRole('recruiter'), deleteJob);

// Recruiter view of applications submitted to a specific owned job
router.get(
  '/:jobId/applications',
  protect,
  authorizeRole('recruiter'),
  getApplicationsForJob
);

export default router;

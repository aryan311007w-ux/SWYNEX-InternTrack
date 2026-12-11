import { Router } from 'express';
import {
  createApplication,
  getApplicationById,
  getMyApplications,
  updateApplicationStatus,
  withdrawApplication,
} from '../controllers/applicationController.js';
import { authorizeRole, protect } from '../middleware/authMiddleware.js';
import { requireDatabase } from '../middleware/requireDatabase.js';

const router = Router();

router.use(requireDatabase);

router.post('/', protect, authorizeRole('candidate'), createApplication);
router.get('/my', protect, authorizeRole('candidate'), getMyApplications);
router.get('/:id', protect, getApplicationById);
router.patch('/:id/withdraw', protect, authorizeRole('candidate'), withdrawApplication);
router.patch('/:id/status', protect, authorizeRole('recruiter'), updateApplicationStatus);

export default router;

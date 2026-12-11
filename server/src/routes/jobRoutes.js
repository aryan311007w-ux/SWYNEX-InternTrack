import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  updateJob,
} from '../controllers/jobController.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireDatabase);

router.get('/', getAllJobs);
router.get('/:id', getJobById);
router.post('/', optionalAuth, createJob);
router.put('/:id', optionalAuth, updateJob);
router.patch('/:id', optionalAuth, updateJob);
router.delete('/:id', optionalAuth, deleteJob);

export default router;

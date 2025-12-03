import { Router } from 'express';
import { systemStats } from '../controllers/adminController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/stats', requireAuth, requireRole('admin'), systemStats);

export default router;
import { Router } from 'express';
import { getProfile, listUsers, updateUser } from '../controllers/userController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/me', requireAuth, getProfile);
router.get('/', requireAuth, requireRole('admin'), listUsers);
router.put('/:id', requireAuth, requireRole('admin'), updateUser);

export default router;
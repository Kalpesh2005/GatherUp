import { Router } from 'express';
import { register, login, requestPasswordReset, resetPassword } from '../controllers/authController';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/password-reset', requestPasswordReset);
router.post('/password-reset/confirm', resetPassword);

export default router;
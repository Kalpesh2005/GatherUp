import { Router } from 'express';
import { purchaseTickets, myPurchases, organizerPurchases } from '../controllers/purchaseController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/purchase', requireAuth, purchaseTickets);
router.get('/my', requireAuth, myPurchases);
router.get('/organizer', requireAuth, organizerPurchases);

export default router;
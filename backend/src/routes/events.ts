import { Router } from 'express';
import {
  createEvent,
  updateEvent,
  deleteEvent,
  getEvent,
  listEvents
} from '../controllers/eventController';
import { requireAuth, requireRole } from '../middleware/auth';
import { createTicket, listTicketsForEvent } from '../controllers/ticketController';

const router = Router();

router.post('/', requireAuth, requireRole('organizer'), createEvent);
router.put('/:id', requireAuth, requireRole('organizer'), updateEvent);
router.delete('/:id', requireAuth, requireRole('organizer'), deleteEvent);
router.get('/:id', getEvent);
router.get('/', listEvents);

// nested ticket routes
router.post('/:eventId/tickets', requireAuth, requireRole('organizer'), createTicket);
router.get('/:eventId/tickets', listTicketsForEvent);

export default router;
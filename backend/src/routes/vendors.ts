import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import * as vendorController from '../controllers/vendorController';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Vendor CRUD
router.get('/', vendorController.getVendors);
router.post('/', requireRole('organizer'), vendorController.createVendor);

// Task status updates (must come before /:id routes to avoid route conflicts)
router.patch('/tasks/:taskId/status', vendorController.updateTaskStatus);
router.post('/tasks/:taskId/complete', vendorController.submitTaskCompletion);

// Vendor-specific routes
router.get('/:id', vendorController.getVendorById);
router.patch('/:id', requireRole('organizer'), vendorController.updateVendor);
router.delete('/:id', requireRole('organizer'), vendorController.deleteVendor);

// Task management
router.get('/:vendorId/tasks', vendorController.getVendorTasks);
router.post('/:vendorId/tasks', requireRole('organizer'), vendorController.assignTask);

// Performance metrics
router.get('/:vendorId/performance', vendorController.getVendorPerformance);

export default router;


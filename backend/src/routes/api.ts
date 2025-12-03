import { Router } from 'express';

const router = Router();

// Base API info route
router.get('/', (_req, res) => {
  res.json({ name: 'GatherUp API', status: 'ok' });
});

export default router;

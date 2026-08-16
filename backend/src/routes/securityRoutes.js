import { Router } from 'express';
import { getSecurityOverview, getSecurityAlerts } from '../controllers/securityController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, getSecurityOverview);
router.get('/alerts', requireAuth, getSecurityAlerts);

export default router;

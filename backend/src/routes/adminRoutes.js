import { Router } from 'express';
import { getSecurityEvents, getAuditLogs, getUsers } from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/security-events', requireAdmin, getSecurityEvents);
router.get('/audit-logs', requireAdmin, getAuditLogs);
router.get('/users', requireAdmin, getUsers);

export default router;

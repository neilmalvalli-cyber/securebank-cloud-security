import { db } from '../database/db.js';
import { listAuditLogs } from '../services/auditService.js';
import { listAllSecurityEvents } from '../services/securityEventService.js';
import { recordAuditEvent } from '../services/auditService.js';

export function getSecurityEvents(req, res) {
  recordAuditEvent({
    userId: req.session.userId,
    event: 'ADMIN_ACCESS',
    ipAddress: req.ip,
    status: 'SUCCESS',
    description: 'Admin viewed security events dashboard',
  });

  const events = listAllSecurityEvents(100);

  const failedLogins = db
    .prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE event = 'LOGIN_FAILURE' AND created_at >= datetime('now', '-7 days')")
    .get().count;
  const successfulLogins = db
    .prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE event = 'LOGIN_SUCCESS' AND created_at >= datetime('now', '-7 days')")
    .get().count;
  const activeUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  const suspiciousEvents = db
    .prepare("SELECT COUNT(*) AS count FROM security_events WHERE severity IN ('high','medium') AND created_at >= datetime('now', '-7 days')")
    .get().count;
  const recentTransfers = db
    .prepare("SELECT COUNT(*) AS count FROM transactions WHERE type='debit' AND created_at >= datetime('now', '-7 days')")
    .get().count;

  return res.json({
    stats: {
      activeUsers,
      failedLogins,
      successfulLogins,
      suspiciousEvents,
      recentTransfers,
      systemStatus: 'operational',
    },
    events,
  });
}

export function getAuditLogs(req, res) {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 500);
  const logs = listAuditLogs({ limit, offset: 0 });
  return res.json({ logs });
}

export function getUsers(req, res) {
  const users = db
    .prepare(
      `SELECT id, email, full_name AS fullName, role, mfa_enabled AS mfaEnabled,
              last_login_at AS lastLoginAt, failed_login_count AS failedLoginCount,
              locked_until AS lockedUntil, created_at AS createdAt
       FROM users ORDER BY created_at DESC`
    )
    .all();
  return res.json({ users });
}

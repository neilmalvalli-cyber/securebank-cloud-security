import { v4 as uuid } from 'uuid';
import { db } from '../database/db.js';
import { logger } from '../utils/logger.js';

const insertAuditLog = db.prepare(`
  INSERT INTO audit_logs (id, user_id, event, ip_address, status, description, created_at)
  VALUES (@id, @user_id, @event, @ip_address, @status, @description, datetime('now'))
`);

/**
 * Records an audit event. This is the single choke point for audit
 * logging so it can later be extended to also forward to AWS
 * CloudWatch Logs / CloudTrail without touching call sites.
 *
 * @param {object} params
 * @param {string|null} params.userId
 * @param {string} params.event - e.g. LOGIN_SUCCESS, TRANSFER_CREATED
 * @param {string} params.ipAddress
 * @param {'SUCCESS'|'FAILURE'} params.status
 * @param {string} [params.description]
 */
export function recordAuditEvent({ userId = null, event, ipAddress, status, description = '' }) {
  const entry = {
    id: uuid(),
    user_id: userId,
    event,
    ip_address: ipAddress || null,
    status,
    description,
  };
  insertAuditLog.run(entry);
  logger.info('audit_event', { event, status, userId });
}

export function listAuditLogs({ limit = 100, offset = 0 } = {}) {
  return db
    .prepare(
      `SELECT audit_logs.id, audit_logs.event, audit_logs.status, audit_logs.ip_address AS ipAddress,
              audit_logs.description, audit_logs.created_at AS createdAt,
              users.full_name AS userName, users.email AS userEmail
       FROM audit_logs
       LEFT JOIN users ON users.id = audit_logs.user_id
       ORDER BY audit_logs.created_at DESC
       LIMIT @limit OFFSET @offset`
    )
    .all({ limit, offset });
}

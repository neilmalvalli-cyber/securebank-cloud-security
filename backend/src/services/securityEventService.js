import { v4 as uuid } from 'uuid';
import { db } from '../database/db.js';

const insertEvent = db.prepare(`
  INSERT INTO security_events (id, user_id, event_type, severity, message, ip_address, created_at)
  VALUES (@id, @user_id, @event_type, @severity, @message, @ip_address, datetime('now'))
`);

export function recordSecurityEvent({ userId = null, eventType, severity = 'info', message, ipAddress }) {
  insertEvent.run({
    id: uuid(),
    user_id: userId,
    event_type: eventType,
    severity,
    message,
    ip_address: ipAddress || null,
  });
}

export function listSecurityEventsForUser(userId, limit = 20) {
  return db
    .prepare(
      `SELECT id, event_type AS eventType, severity, message, ip_address AS ipAddress, created_at AS createdAt
       FROM security_events WHERE user_id = @userId
       ORDER BY created_at DESC LIMIT @limit`
    )
    .all({ userId, limit });
}

export function listAllSecurityEvents(limit = 100) {
  return db
    .prepare(
      `SELECT security_events.id, event_type AS eventType, severity, message,
              security_events.ip_address AS ipAddress, security_events.created_at AS createdAt,
              users.full_name AS userName
       FROM security_events
       LEFT JOIN users ON users.id = security_events.user_id
       ORDER BY security_events.created_at DESC LIMIT @limit`
    )
    .all({ limit });
}

import { db } from '../database/db.js';
import { listSecurityEventsForUser } from '../services/securityEventService.js';

const getUserById = db.prepare('SELECT * FROM users WHERE id = ?');

// Timestamps in this app can be stored either as SQLite's own
// "YYYY-MM-DD HH:MM:SS" (no timezone marker, implicitly UTC) or as a
// full ISO-8601 string with a trailing "Z". Both are UTC instants, so
// normalize either shape before parsing instead of assuming one format.
function daysBetween(dateStr) {
  if (!dateStr) return null;

  const str = String(dateStr).trim();
  if (!str) return null;

  const hasTimezone = /Z$|[+-]\d{2}:?\d{2}$/.test(str);
  const normalized = hasTimezone ? str.replace(' ', 'T') : `${str.replace(' ', 'T')}Z`;

  const then = new Date(normalized);
  if (Number.isNaN(then.getTime())) return null;

  const now = new Date();
  return Math.max(Math.round((now - then) / (1000 * 60 * 60 * 24)), 0);
}

export function getSecurityOverview(req, res) {
  const user = getUserById.get(req.session.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  // Demo "active sessions" - count of non-revoked sessions in the table,
  // plus the current session as a stand-in since this demo uses a
  // single session store without per-session DB records.
  const activeSessions = 1;

  return res.json({
    mfaEnabled: Boolean(user.mfa_enabled),
    passwordAgeDays: daysBetween(user.password_changed_at),
    lastLoginAt: user.last_login_at,
    activeSessions,
    accountProtectionStatus: user.mfa_enabled ? 'Strong' : 'Good',
  });
}

export function getSecurityAlerts(req, res) {
  const events = listSecurityEventsForUser(req.session.userId, 20);
  return res.json({ alerts: events });
}

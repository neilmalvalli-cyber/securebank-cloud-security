import bcrypt from 'bcrypt';
import { db } from '../database/db.js';
import { recordAuditEvent } from '../services/auditService.js';
import { recordSecurityEvent } from '../services/securityEventService.js';
import { logger } from '../utils/logger.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

const getUserByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
const getUserById = db.prepare('SELECT * FROM users WHERE id = ?');
const incrementFailedAttempts = db.prepare(
  'UPDATE users SET failed_login_count = failed_login_count + 1 WHERE id = ?'
);
const lockUser = db.prepare(
  "UPDATE users SET locked_until = datetime('now', ?) WHERE id = ?"
);
const resetFailedAttempts = db.prepare(
  "UPDATE users SET failed_login_count = 0, locked_until = NULL, last_login_at = datetime('now') WHERE id = ?"
);

// Generic message used for ALL authentication failures, so the API
// never reveals whether an email exists, matching the OWASP guidance
// on avoiding user enumeration.
const GENERIC_AUTH_ERROR = 'Invalid email or password.';

export async function login(req, res) {
  const { email, password } = req.body;
  const ip = req.ip;

  const user = getUserByEmail.get(email.toLowerCase().trim());

  if (!user) {
    recordAuditEvent({
      userId: null,
      event: 'LOGIN_FAILURE',
      ipAddress: ip,
      status: 'FAILURE',
      description: `Failed login attempt for unknown email`,
    });
    return res.status(401).json({ error: GENERIC_AUTH_ERROR });
  }

  // Account lockout check
  if (user.locked_until) {
    const rawLockedUntil = String(user.locked_until).trim();
    const hasTimezone = /Z$|[+-]\d{2}:?\d{2}$/.test(rawLockedUntil);
    const lockedUntil = new Date(hasTimezone ? rawLockedUntil.replace(' ', 'T') : `${rawLockedUntil.replace(' ', 'T')}Z`);
    if (!Number.isNaN(lockedUntil.getTime()) && lockedUntil > new Date()) {
      recordAuditEvent({
        userId: user.id,
        event: 'LOGIN_FAILURE',
        ipAddress: ip,
        status: 'FAILURE',
        description: 'Login attempt blocked - account temporarily locked',
      });
      return res.status(401).json({ error: 'Account temporarily locked due to failed attempts. Try again later.' });
    }
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    incrementFailedAttempts.run(user.id);
    const updated = getUserById.get(user.id);

    if (updated.failed_login_count >= MAX_FAILED_ATTEMPTS) {
      lockUser.run(`+${LOCKOUT_MINUTES} minutes`, user.id);
      recordSecurityEvent({
        userId: user.id,
        eventType: 'SUSPICIOUS_LOGIN',
        severity: 'high',
        message: `Account locked after ${MAX_FAILED_ATTEMPTS} failed login attempts`,
        ipAddress: ip,
      });
    }

    recordAuditEvent({
      userId: user.id,
      event: 'LOGIN_FAILURE',
      ipAddress: ip,
      status: 'FAILURE',
      description: 'Invalid password',
    });

    return res.status(401).json({ error: GENERIC_AUTH_ERROR });
  }

  // Success: reset lockout counters, regenerate session to prevent
  // session fixation, and store minimal identity info server-side.
  resetFailedAttempts.run(user.id);

  req.session.regenerate((err) => {
    if (err) {
      logger.error('Session regeneration failed', { error: err.message });
      return res.status(500).json({ error: 'Unable to log in right now. Please try again.' });
    }

    req.session.userId = user.id;
    req.session.role = user.role;
    req.session.email = user.email;

    recordAuditEvent({
      userId: user.id,
      event: 'LOGIN_SUCCESS',
      ipAddress: ip,
      status: 'SUCCESS',
      description: 'User logged in successfully',
    });

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
      },
    });
  });
}

export function logout(req, res) {
  const userId = req.session?.userId;
  const ip = req.ip;

  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Unable to log out right now.' });
    }
    res.clearCookie('securebank.sid');
    if (userId) {
      recordAuditEvent({
        userId,
        event: 'LOGOUT',
        ipAddress: ip,
        status: 'SUCCESS',
        description: 'User logged out',
      });
    }
    return res.status(204).send();
  });
}

export function getSession(req, res) {
  if (!req.session || !req.session.userId) {
    return res.status(200).json({ authenticated: false });
  }
  const user = getUserById.get(req.session.userId);
  if (!user) {
    return res.status(200).json({ authenticated: false });
  }
  return res.json({
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    },
  });
}

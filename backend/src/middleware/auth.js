/**
 * Server-side authentication/authorization enforcement.
 * The frontend never decides access — every protected route relies
 * on these middlewares checking the server-side session.
 */

export function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.session.role !== 'admin') {
    return res.status(403).json({ error: 'You do not have permission to access this resource.' });
  }
  return next();
}

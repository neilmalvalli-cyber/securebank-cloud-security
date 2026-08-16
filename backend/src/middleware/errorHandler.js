import { logger } from '../utils/logger.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Resource not found.' });
}

// Express recognizes error-handling middleware by its 4-argument signature.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  logger.error('Unhandled application error', {
    message: err.message,
    path: req.path,
    method: req.method,
    requestId: req.requestId,
  });

  const isProduction = process.env.NODE_ENV === 'production';

  res.status(err.status || 500).json({
    error: 'An unexpected error occurred. Please try again later.',
    ...(isProduction ? {} : { debug: err.message }),
  });
}

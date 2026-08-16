import { v4 as uuid } from 'uuid';
import { logger } from '../utils/logger.js';

/**
 * Attaches a request ID to every request/response and logs a single
 * structured line per request. This shape is intentionally close to
 * what CloudWatch Logs / Log Insights expects, so shipping these logs
 * to CloudWatch later is a transport change, not a rewrite.
 */
export function requestLogger(req, res, next) {
  req.requestId = uuid();
  res.setHeader('X-Request-Id', req.requestId);

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    logger.info('http_request', {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs),
      ip: req.ip,
    });
  });

  next();
}

/**
 * Minimal structured logger.
 *
 * All log lines are emitted as single-line JSON to stdout/stderr so that
 * they can later be shipped to Amazon CloudWatch Logs (e.g. via the
 * CloudWatch agent, Fluent Bit, or Nginx/systemd journal forwarding)
 * without changing application code.
 *
 * NEVER log: passwords, password hashes, session secrets, session IDs,
 * auth tokens, or full account numbers.
 */

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'password_hash',
  'sessionSecret',
  'secret',
  'token',
  'authorization',
  'cookie',
]);

function redact(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const clone = Array.isArray(obj) ? [] : {};
  for (const [key, value] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(key)) {
      clone[key] = '[REDACTED]';
    } else if (value && typeof value === 'object') {
      clone[key] = redact(value);
    } else {
      clone[key] = value;
    }
  }
  return clone;
}

function write(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...redact(meta),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (message, meta) => write('info', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  error: (message, meta) => write('error', message, meta),
};

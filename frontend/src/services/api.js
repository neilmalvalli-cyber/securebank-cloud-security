/**
 * Thin fetch wrapper. Always sends credentials (session cookie) and
 * normalizes error handling so components don't repeat try/catch
 * boilerplate. The backend is the source of truth for auth state -
 * this file never stores tokens or credentials client-side.
 *
 * Production: BASE_URL is a relative path so the browser talks to
 * Nginx on the same origin, which proxies /api -> 127.0.0.1:4000.
 * Never point this at a hardcoded host/port.
 */

const BASE_URL = '/api';

class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * User-facing message for an error, derived from HTTP status.
 * Never surfaces raw backend strings for server/unknown failures.
 */
function friendlyMessage(err) {
  if (err instanceof ApiError) {
    if (err.status === 0) {
      return 'Unable to connect to SecureBank. Please check your connection.';
    }
    if (err.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }
    if (err.status === 403) {
      return "You don't have permission to perform this action.";
    }
    if (err.status === 404) {
      return 'The requested information could not be found.';
    }
    if (err.status === 429) {
      return 'Too many attempts. Please wait a few minutes and try again.';
    }
    if (err.status >= 500) {
      return 'Something went wrong. Please try again.';
    }
    // 4xx (validation, business rules) - the backend message is safe to show.
    return err.message || 'Your request could not be completed. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    // Network failure / server unreachable / CORS - no HTTP response at all.
    throw new ApiError('Unable to connect to SecureBank. Please check your connection.', 0);
  }

  let body = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }

  if (!res.ok) {
    throw new ApiError(body?.error || 'Something went wrong.', res.status, body?.details);
  }

  return body;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, data) => request(path, { method: 'POST', body: data ? JSON.stringify(data) : undefined }),
  put: (path, data) => request(path, { method: 'PUT', body: data ? JSON.stringify(data) : undefined }),
};

export { ApiError, friendlyMessage };

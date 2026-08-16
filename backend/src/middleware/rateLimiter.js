import rateLimit from 'express-rate-limit';

// Strict limiter for login attempts to slow down brute-force/credential
// stuffing attacks. Keyed by IP; in production behind Nginx make sure
// X-Forwarded-For / trust proxy is configured correctly (done in app.js).
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
});

// General API limiter as defense-in-depth against abuse/scraping.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
});

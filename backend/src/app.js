import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import session from 'express-session';

import { apiLimiter } from './middleware/rateLimiter.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import securityRoutes from './routes/securityRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  const isProduction = process.env.NODE_ENV === 'production';

  // The app will sit behind Nginx on EC2; trust the first proxy hop so
  // req.ip / rate limiting reflect the real client IP from X-Forwarded-For.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
      credentials: true,
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(requestLogger);

  app.use(
    session({
      name: 'securebank.sid',
      secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: isProduction, // requires HTTPS in production (Nginx/ACM terminates TLS)
        sameSite: 'strict',
        maxAge: 1000 * 60 * 30, // 30 minutes
      },
    })
  );

  app.use('/api', apiLimiter);

  app.get('/health', (req, res) => {
    res.json({ status: 'healthy' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/account', accountRoutes);
  app.use('/api/transactions', transactionRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/security', securityRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

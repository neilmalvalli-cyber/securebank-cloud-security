import { Router } from 'express';
import { z } from 'zod';
import { login, logout, getSession } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(255),
  password: z.string().min(1, 'Password is required.').max(200),
});

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

router.post('/login', loginLimiter, validate(loginSchema), asyncHandler(login));
router.post('/logout', logout);
router.get('/session', getSession);

export default router;

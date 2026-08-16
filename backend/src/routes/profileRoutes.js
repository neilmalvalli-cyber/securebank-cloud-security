import { Router } from 'express';
import { z } from 'zod';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Enter a valid 10-digit phone number.'),
});

router.get('/', requireAuth, getProfile);
router.put('/', requireAuth, validate(updateProfileSchema), updateProfile);

export default router;

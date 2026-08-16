import { Router } from 'express';
import { z } from 'zod';
import { listTransactions, createTransfer } from '../controllers/transactionController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const transferSchema = z.object({
  recipientName: z.string().trim().min(2, 'Recipient name is required.').max(100),
  recipientAccountNumber: z
    .string()
    .trim()
    .regex(/^\d{9,18}$/, 'Enter a valid account number.'),
  amount: z
    .number({ invalid_type_error: 'Amount must be a number.' })
    .positive('Amount must be greater than zero.')
    .max(10000000, 'Amount exceeds the maximum allowed transfer.'),
  description: z.string().trim().max(200).optional().default(''),
});

router.get('/', requireAuth, listTransactions);
router.post('/transfer', requireAuth, validate(transferSchema), createTransfer);

export default router;

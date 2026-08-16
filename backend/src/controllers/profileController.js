import { db } from '../database/db.js';
import { maskAccountNumber, maskPhone } from '../utils/mask.js';
import { recordAuditEvent } from '../services/auditService.js';

const getUserById = db.prepare('SELECT * FROM users WHERE id = ?');
const getAccountByUserId = db.prepare('SELECT * FROM accounts WHERE user_id = ?');
const updateProfileStmt = db.prepare('UPDATE users SET full_name = @full_name, phone = @phone WHERE id = @id');

export function getProfile(req, res) {
  const user = getUserById.get(req.session.userId);
  const account = getAccountByUserId.get(req.session.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({
    fullName: user.full_name,
    email: user.email,
    phoneMasked: maskPhone(user.phone),
    accountNumberMasked: account ? maskAccountNumber(account.account_number) : null,
    accountType: account ? account.account_type : null,
    lastLoginAt: user.last_login_at,
  });
}

export function updateProfile(req, res) {
  const { fullName, phone } = req.body;
  const user = getUserById.get(req.session.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  updateProfileStmt.run({ id: user.id, full_name: fullName, phone });

  recordAuditEvent({
    userId: user.id,
    event: 'PROFILE_UPDATED',
    ipAddress: req.ip,
    status: 'SUCCESS',
    description: 'Profile details updated',
  });

  return res.json({ message: 'Profile updated successfully.' });
}

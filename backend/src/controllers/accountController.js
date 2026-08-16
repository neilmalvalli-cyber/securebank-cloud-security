import { db } from '../database/db.js';
import { maskAccountNumber } from '../utils/mask.js';

const getAccountByUserId = db.prepare('SELECT * FROM accounts WHERE user_id = ?');

function toRupees(paise) {
  return Number((paise / 100).toFixed(2));
}

export function getAccount(req, res) {
  const account = getAccountByUserId.get(req.session.userId);
  if (!account) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  return res.json({
    accountType: account.account_type,
    accountNumberMasked: maskAccountNumber(account.account_number),
    balance: toRupees(account.balance),
    availableBalance: toRupees(account.available_balance),
    currency: account.currency,
  });
}

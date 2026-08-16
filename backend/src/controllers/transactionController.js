import { v4 as uuid } from 'uuid';
import { db } from '../database/db.js';
import { recordAuditEvent } from '../services/auditService.js';
import { recordSecurityEvent } from '../services/securityEventService.js';

const getAccountByUserId = db.prepare('SELECT * FROM accounts WHERE user_id = ?');

function toRupees(paise) {
  return Number((paise / 100).toFixed(2));
}

function toPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

export function listTransactions(req, res) {
  const account = getAccountByUserId.get(req.session.userId);
  if (!account) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 10, 1), 50);
  const search = (req.query.search || '').trim();
  const typeFilter = req.query.type; // 'credit' | 'debit' | undefined

  let whereClauses = ['account_id = @accountId'];
  const params = { accountId: account.id, limit: pageSize, offset: (page - 1) * pageSize };

  if (search) {
    whereClauses.push('(description LIKE @search OR counterparty_name LIKE @search)');
    params.search = `%${search}%`;
  }
  if (typeFilter === 'credit' || typeFilter === 'debit') {
    whereClauses.push('type = @type');
    params.type = typeFilter;
  }

  const whereSql = whereClauses.join(' AND ');

  const total = db
    .prepare(`SELECT COUNT(*) AS count FROM transactions WHERE ${whereSql}`)
    .get(params).count;

  const rows = db
    .prepare(
      `SELECT id, type, amount, description, counterparty_name AS counterpartyName,
              status, created_at AS createdAt
       FROM transactions
       WHERE ${whereSql}
       ORDER BY created_at DESC
       LIMIT @limit OFFSET @offset`
    )
    .all(params);

  return res.json({
    transactions: rows.map((t) => ({ ...t, amount: toRupees(t.amount) })),
    pagination: { page, pageSize, total, totalPages: Math.max(Math.ceil(total / pageSize), 1) },
  });
}

const transferStatement = db.transaction((account, amountPaise, description, recipientName, recipientAccount) => {
  const debitId = uuid();
  db.prepare(
    `INSERT INTO transactions (id, account_id, type, amount, description, counterparty_name, counterparty_account, status, created_at)
     VALUES (@id, @account_id, 'debit', @amount, @description, @counterparty_name, @counterparty_account, 'completed', datetime('now'))`
  ).run({
    id: debitId,
    account_id: account.id,
    amount: amountPaise,
    description,
    counterparty_name: recipientName,
    counterparty_account: recipientAccount,
  });

  db.prepare('UPDATE accounts SET balance = balance - @amount, available_balance = available_balance - @amount WHERE id = @id').run({
    amount: amountPaise,
    id: account.id,
  });

  return debitId;
});

export function createTransfer(req, res) {
  const { recipientName, recipientAccountNumber, amount, description } = req.body;
  const ip = req.ip;

  const account = getAccountByUserId.get(req.session.userId);
  if (!account) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const amountPaise = toPaise(amount);

  if (amountPaise <= 0) {
    return res.status(400).json({ error: 'Transfer amount must be greater than zero.' });
  }

  if (amountPaise > account.available_balance) {
    recordAuditEvent({
      userId: req.session.userId,
      event: 'TRANSFER_FAILED',
      ipAddress: ip,
      status: 'FAILURE',
      description: `Attempted transfer of ${amount} exceeding available balance`,
    });
    return res.status(400).json({ error: 'Insufficient available balance for this transfer.' });
  }

  const transactionId = transferStatement(account, amountPaise, description || `Transfer to ${recipientName}`, recipientName, recipientAccountNumber);

  recordAuditEvent({
    userId: req.session.userId,
    event: 'TRANSFER_CREATED',
    ipAddress: ip,
    status: 'SUCCESS',
    description: `Transfer of ₹${amount} to ${recipientName} (${recipientAccountNumber})`,
  });

  // Demo heuristic: flag unusually large transfers as a security event,
  // illustrating where anomaly detection would plug in later.
  if (amountPaise > 5000000) {
    recordSecurityEvent({
      userId: req.session.userId,
      eventType: 'UNUSUAL_TRANSACTION',
      severity: 'medium',
      message: `Unusually large transfer of ₹${amount} to ${recipientName}`,
      ipAddress: ip,
    });
  }

  return res.status(201).json({
    transactionId,
    status: 'completed',
    message: 'Transfer completed successfully.',
  });
}

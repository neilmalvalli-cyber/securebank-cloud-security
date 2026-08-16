import 'dotenv/config';
import bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';
import { db, initDatabase } from './db.js';
import { logger } from '../utils/logger.js';

const SALT_ROUNDS = 12;

// Every other timestamp in this app is written with SQLite's
// datetime('now'), which produces "YYYY-MM-DD HH:MM:SS" (UTC, no
// timezone marker). Seed data needs to match that exact shape -
// previously this returned a full ISO string (with "T" and a
// trailing "Z"), and downstream date parsing that assumed the
// SQLite shape would double up the "Z" and produce "Invalid Date".
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

async function seed() {
  initDatabase();

  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existingUsers.count > 0) {
    logger.info('Database already seeded, skipping.');
    return;
  }

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, phone, role, mfa_enabled, password_changed_at, last_login_at, created_at)
    VALUES (@id, @email, @password_hash, @full_name, @phone, @role, @mfa_enabled, @password_changed_at, @last_login_at, @created_at)
  `);

  const insertAccount = db.prepare(`
    INSERT INTO accounts (id, user_id, account_number, account_type, balance, available_balance, currency)
    VALUES (@id, @user_id, @account_number, @account_type, @balance, @available_balance, @currency)
  `);

  const insertTransaction = db.prepare(`
    INSERT INTO transactions (id, account_id, type, amount, description, counterparty_name, counterparty_account, status, created_at)
    VALUES (@id, @account_id, @type, @amount, @description, @counterparty_name, @counterparty_account, @status, @created_at)
  `);

  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, user_id, event, ip_address, status, description, created_at)
    VALUES (@id, @user_id, @event, @ip_address, @status, @description, @created_at)
  `);

  const insertSecurityEvent = db.prepare(`
    INSERT INTO security_events (id, user_id, event_type, severity, message, ip_address, created_at)
    VALUES (@id, @user_id, @event_type, @severity, @message, @ip_address, @created_at)
  `);

  // --- Demo user ---
  const userId = uuid();
  const userPasswordHash = await bcrypt.hash('SecurePass123!', SALT_ROUNDS);
  insertUser.run({
    id: userId,
    email: 'neil.malvalli@securebank.test',
    password_hash: userPasswordHash,
    full_name: 'Neil Malvalli',
    phone: '9876543210',
    role: 'user',
    mfa_enabled: 0,
    password_changed_at: daysAgo(46),
    last_login_at: daysAgo(1),
    created_at: daysAgo(220),
  });

  const accountId = uuid();
  insertAccount.run({
    id: accountId,
    user_id: userId,
    account_number: '4000123456784821',
    account_type: 'Savings',
    balance: 8425000, // ₹84,250.00 in paise
    available_balance: 8175000, // ₹81,750.00 in paise
    currency: 'INR',
  });

  const demoTransactions = [
    { type: 'credit', amount: 5000000, description: 'Salary Credit - Acme Corp', counterparty_name: 'Acme Corp', days: 3 },
    { type: 'debit', amount: 250000, description: 'Electricity Bill Payment', counterparty_name: 'State Power Co.', days: 4 },
    { type: 'debit', amount: 120000, description: 'Grocery Store Purchase', counterparty_name: 'FreshMart', days: 6 },
    { type: 'debit', amount: 45000, description: 'Streaming Subscription', counterparty_name: 'StreamPlus', days: 8 },
    { type: 'credit', amount: 300000, description: 'Refund - Online Order', counterparty_name: 'ShopEasy', days: 10 },
    { type: 'debit', amount: 800000, description: 'Rent Payment', counterparty_name: 'Property Management LLP', days: 15 },
    { type: 'debit', amount: 60000, description: 'Restaurant', counterparty_name: 'The Coastal Kitchen', days: 17 },
    { type: 'credit', amount: 1500000, description: 'Freelance Payment', counterparty_name: 'Design Studio Co', days: 22 },
    { type: 'debit', amount: 350000, description: 'Mobile Recharge & Internet', counterparty_name: 'TeleConnect', days: 25 },
    { type: 'debit', amount: 90000, description: 'Fuel', counterparty_name: 'HP Petrol Pump', days: 28 },
  ];

  for (const t of demoTransactions) {
    insertTransaction.run({
      id: uuid(),
      account_id: accountId,
      type: t.type,
      amount: t.amount,
      description: t.description,
      counterparty_name: t.counterparty_name,
      counterparty_account: null,
      status: 'completed',
      created_at: daysAgo(t.days),
    });
  }

  insertAudit.run({
    id: uuid(),
    user_id: userId,
    event: 'LOGIN_SUCCESS',
    ip_address: '203.0.113.10',
    status: 'SUCCESS',
    description: 'User logged in successfully',
    created_at: daysAgo(1),
  });

  insertSecurityEvent.run({
    id: uuid(),
    user_id: userId,
    event_type: 'NEW_DEVICE_LOGIN',
    severity: 'low',
    message: 'Login detected from a new device (Chrome on Windows)',
    ip_address: '203.0.113.10',
    created_at: daysAgo(9),
  });

  insertSecurityEvent.run({
    id: uuid(),
    user_id: userId,
    event_type: 'PASSWORD_CHANGED',
    severity: 'info',
    message: 'Account password was changed',
    ip_address: '203.0.113.10',
    created_at: daysAgo(46),
  });

  // --- Admin user ---
  const adminId = uuid();
  const adminPasswordHash = await bcrypt.hash('AdminPass123!', SALT_ROUNDS);
  insertUser.run({
    id: adminId,
    email: 'admin@securebank.test',
    password_hash: adminPasswordHash,
    full_name: 'Security Admin',
    phone: '9123456780',
    role: 'admin',
    mfa_enabled: 1,
    password_changed_at: daysAgo(10),
    last_login_at: daysAgo(0),
    created_at: daysAgo(365),
  });

  const adminAccountId = uuid();
  insertAccount.run({
    id: adminAccountId,
    user_id: adminId,
    account_number: '4000987654329013',
    account_type: 'Checking',
    balance: 1200000,
    available_balance: 1200000,
    currency: 'INR',
  });

  // A couple of suspicious/failed-login style events so the admin
  // dashboard and audit log pages have realistic content out of the box.
  insertAudit.run({
    id: uuid(),
    user_id: null,
    event: 'LOGIN_FAILURE',
    ip_address: '198.51.100.23',
    status: 'FAILURE',
    description: 'Failed login attempt for neil.malvalli@securebank.test (invalid password)',
    created_at: daysAgo(2),
  });

  insertAudit.run({
    id: uuid(),
    user_id: null,
    event: 'LOGIN_FAILURE',
    ip_address: '198.51.100.23',
    status: 'FAILURE',
    description: 'Failed login attempt for neil.malvalli@securebank.test (invalid password)',
    created_at: daysAgo(2),
  });

  insertSecurityEvent.run({
    id: uuid(),
    user_id: null,
    event_type: 'SUSPICIOUS_LOGIN',
    severity: 'high',
    message: 'Multiple failed login attempts detected from IP 198.51.100.23',
    ip_address: '198.51.100.23',
    created_at: daysAgo(2),
  });

  logger.info('Database seeded successfully', {
    demoUser: 'neil.malvalli@securebank.test',
    adminUser: 'admin@securebank.test',
  });
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error('Seeding failed', { error: err.message });
    process.exit(1);
  });

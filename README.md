# SecureBank

A demo digital banking application built as the **application layer** for an AWS Cloud Security portfolio project. SecureBank implements realistic banking features (accounts, transactions, transfers, security center, admin dashboard) with security controls built in from the start, so it can be progressively hardened with AWS services (IAM, Secrets Manager, CloudWatch, CloudTrail, KMS, WAF) without a rewrite.

> **This is a demonstration application.** No real banking, payment, or customer data is used or integrated.

---

## 1. Project overview

SecureBank simulates a retail banking product with:

- Session-based authentication with account lockout and rate limiting
- A dashboard, transaction history, and a dummy money-transfer flow
- A personal Security Center with MFA status, password age, and alerts
- An admin-only Security Dashboard and Audit Log viewer
- Full audit logging of every security-sensitive action

## 2. Architecture

```
                 ┌────────────────────┐
   Internet ───▶ │  Nginx :80 / :443  │  (reverse proxy, future TLS termination)
                 └─────────┬──────────┘
                           │
                 ┌─────────▼──────────┐
                 │  Node.js / Express │  (backend/, port 4000)
                 │  - sessions        │
                 │  - REST API        │
                 │  - audit logging   │
                 └─────────┬──────────┘
                           │
                 ┌─────────▼──────────┐
                 │      SQLite        │  (backend/data/securebank.db)
                 └─────────────────────┘

   React (Vite) SPA served as static files, calling the API at /api/*
```

In production, Nginx serves the built frontend (`frontend/dist`) as static files and reverse-proxies `/api/*` and `/health` to the Node process on `127.0.0.1:4000`.

## 3. Technologies

| Layer      | Stack                                                              |
|------------|---------------------------------------------------------------------|
| Frontend   | React 18, Vite, React Router                                       |
| Backend    | Node.js, Express                                                    |
| Database   | SQLite (via `better-sqlite3`)                                       |
| Security   | bcrypt, Helmet, express-rate-limit, express-session, Zod validation |

## 4. Project structure

```
securebank/
  backend/
    src/
      routes/          Express route definitions
      controllers/      Request handlers
      services/         Audit logging, security event logic
      middleware/       Auth, validation, rate limiting, error handling
      database/         SQLite connection, schema.sql, seed script
      utils/            Logger, data-masking helpers
      app.js            Express app assembly
      server.js         Entry point, graceful shutdown
    .env.example
  frontend/
    src/
      pages/            Landing, Login, Dashboard, Transactions, Transfer,
                         Profile, SecurityCenter, SecurityAlerts,
                         AdminDashboard, AuditLogs
      layouts/          DashboardLayout (sidebar nav)
      components/       Route guards, icons, StatCard
      services/         API fetch wrapper
      hooks/            useAuth (session context)
      utils/            Formatting helpers
  README.md
  .gitignore
```

## 5. Installation

Requires **Node.js 18+** and npm.

```bash
# Backend
cd securebank/backend
npm install

# Frontend
cd ../frontend
npm install
```

## 6. Environment variables

Copy `backend/.env.example` to `backend/.env` and adjust as needed:

```
PORT=4000
HOST=0.0.0.0
NODE_ENV=development
SESSION_SECRET=change-this-to-a-long-random-string-in-production
DATABASE_PATH=./data/securebank.db
CORS_ORIGIN=http://localhost:5173
```

Never commit a real `.env` file. In production, `SESSION_SECRET` **must** be a long random value — the server refuses to start in `NODE_ENV=production` with the default placeholder.

## 7. Database setup

The schema is created automatically on server start. To seed demo data:

```bash
cd backend
npm run seed
```

This creates one normal user and one admin user with realistic dummy transactions, audit logs, and security events. Re-running `seed` is a no-op if data already exists.

## 8. Running the backend

```bash
cd backend
npm run dev      # auto-restarts on changes
# or
npm start
```

The API listens on `http://localhost:4000`. Health check: `GET /health` → `{"status":"healthy"}`.

## 9. Running the frontend

```bash
cd frontend
npm run dev
```

Opens on `http://localhost:5173`. The Vite dev server proxies `/api/*` and `/health` to the backend on port 4000 (see `vite.config.js`).

## 10. API endpoints

| Method | Path                          | Auth        | Description                        |
|--------|-------------------------------|-------------|--------------------------------------|
| POST   | `/api/auth/login`             | —           | Log in (rate-limited)                |
| POST   | `/api/auth/logout`            | Session     | Log out, destroys session            |
| GET    | `/api/auth/session`           | —           | Current session status               |
| GET    | `/api/account`                | User        | Account summary (masked)             |
| GET    | `/api/transactions`           | User        | Paginated, searchable, filterable    |
| POST   | `/api/transactions/transfer`  | User        | Create a dummy transfer              |
| GET    | `/api/profile`                | User        | Profile (masked fields)              |
| PUT    | `/api/profile`                | User        | Update name/phone                    |
| GET    | `/api/security`                | User        | MFA, password age, session count     |
| GET    | `/api/security/alerts`         | User        | Recent security events               |
| GET    | `/api/admin/security-events`   | Admin       | System-wide stats + event feed       |
| GET    | `/api/admin/audit-logs`        | Admin       | Full audit trail                     |
| GET    | `/api/admin/users`             | Admin       | User list (no password hashes)       |
| GET    | `/health`                      | —           | Health check                         |

All authenticated endpoints require a valid session cookie (`securebank.sid`); admin endpoints additionally require `role = admin`, enforced server-side.

## 11. Demo accounts

| Role  | Email                        | Password         |
|-------|-------------------------------|-------------------|
| User  | `neil.malvalli@securebank.test`   | `SecurePass123!`  |
| Admin | `admin@securebank.test`       | `AdminPass123!`   |

## 12. Security controls implemented

- **Password security**: bcrypt hashing (12 rounds), never returned by any API response
- **Session auth**: server-side sessions, `HttpOnly`, `SameSite=Strict`, `Secure` in production, regenerated on login (fixation protection)
- **Brute-force protection**: per-IP login rate limiting + per-account lockout after 5 failed attempts (15 min)
- **Generic auth errors**: identical error for "no such user" and "wrong password" (no user enumeration)
- **Input validation**: Zod schemas on every write endpoint
- **SQL injection protection**: 100% parameterized queries via `better-sqlite3` prepared statements
- **Authorization**: `requireAuth`/`requireAdmin` middleware enforced server-side, never trusted from the client
- **Security headers**: Helmet (CSP defaults, HSTS-ready, etc.)
- **CORS**: explicit allow-list via `CORS_ORIGIN`
- **Data masking**: account numbers, phone numbers masked in all API responses
- **Audit logging**: every login, logout, transfer, profile update, and admin access recorded
- **Security event logging**: suspicious logins, large transfers, account lockouts
- **No secrets in source**: all config via environment variables; `.env` is git-ignored
- **Safe error handling**: stack traces never returned to the client in production
- **Structured JSON logs**: request logs and audit events are single-line JSON, ready for log shipping

## 13. Threat model (summary)

| Threat                          | Mitigation today                                   | Future AWS control            |
|----------------------------------|-----------------------------------------------------|--------------------------------|
| Credential stuffing / brute force| Rate limiting + account lockout                     | WAF rate-based rules           |
| Session hijacking                | HttpOnly/SameSite cookies, session regen            | TLS via ACM, CloudFront        |
| SQL injection                    | Parameterized queries only                          | RDS + IAM auth                 |
| Data exposure in logs            | Redaction of secrets/passwords in logger            | CloudWatch Logs + KMS encryption|
| Privilege escalation             | Server-side role checks on every admin route        | IAM least-privilege policies   |
| Secrets in source control        | `.env` + `.gitignore`, no hardcoded secrets          | AWS Secrets Manager             |
| Unmonitored intrusion attempts   | Audit + security event tables                        | CloudTrail + GuardDuty          |
| Unpatched dependencies           | Minimal, well-known dependency set                   | Systems Manager patching, ECR scanning |

## 14. Future AWS security architecture

Planned progressive hardening, without rewriting the application:

1. Deploy backend + built frontend to the existing EC2 instance (Amazon Linux 2023) behind the existing Nginx.
2. Terminate TLS at Nginx (or ACM + ALB later) — enforce HTTPS only.
3. Move `SESSION_SECRET` and any future API keys into **AWS Secrets Manager**, fetched at boot via the EC2 instance role (no keys in `.env` on the box).
4. Ship structured JSON logs to **CloudWatch Logs**; the logger module is already structured for this.
5. Enable **CloudTrail** for account-level API activity auditing (separate from the app's own audit log).
6. Add **KMS** encryption for the database file/EBS volume and any secrets at rest.
7. Put **AWS WAF** in front of the public entry point for common web exploits and rate-based rules.
8. Tighten the **security group** and IAM instance role to least privilege as each service is added.
9. Add **Systems Manager** patch baselines and vulnerability scanning.
10. Longer term: replace SQLite with an AWS-managed database (RDS/Aurora) behind the same data-access layer.

## 15. Deployment architecture (target)

```
Internet
   |
   v
Nginx :80/:443  (existing EC2, Amazon Linux 2023)
   |  reverse proxy /api, /health -> 127.0.0.1:4000
   |  serves frontend/dist as static files
   v
Node.js (systemd service, PORT=4000, HOST=127.0.0.1)
   |
   v
SQLite (backend/data/securebank.db)
```

---

## Known limitations

- SQLite is single-file and not suited for concurrent production traffic — intended to be replaced with an AWS-managed database later.
- No MFA enrollment flow is implemented; the Security Center only *displays* MFA status (seeded true/false) as a placeholder for a future TOTP/SMS integration.
- "Active sessions" is a simplified placeholder value (this demo does not track multiple concurrent sessions per user in the `sessions` table yet).
- Transfers are entirely internal/dummy — no real payment rails, no external account verification.
- **This codebase was written and syntax-checked (`node --check` on every backend file, bracket-balance verified on every frontend file) but was not run end-to-end**, because this development sandbox has no network access to install npm dependencies. Before deploying, run the manual verification steps below yourself.

## Recommended manual verification (run these yourself before deploying)

```bash
# Backend
cd backend
npm install
npm run seed
npm run dev
curl http://localhost:4000/health
curl -i -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"neil.malvalli@securebank.test","password":"SecurePass123!"}'
# Try a wrong password 6+ times in a row to confirm lockout + rate limiting
# Confirm GET /api/admin/users returns 401/403 without an admin session

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
# Open http://localhost:5173, log in with both demo accounts, and click through
# every page: Dashboard, Transactions (search/filter/pagination), Transfer
# (details -> review -> confirm -> success), Profile edit, Security Center,
# Security Alerts, and (as admin) Admin Dashboard + Audit Logs.
```

## Recommended next steps for deploying to your EC2 instance

1. `git init` this project and push to your repository.
2. On the EC2 instance: `git clone`, `npm install --production` in `backend/`, `npm install && npm run build` in `frontend/`.
3. Create a real `backend/.env` on the instance (never commit it) with a strong `SESSION_SECRET`.
4. Run the backend as a `systemd` service bound to `127.0.0.1:4000`.
5. Configure Nginx to serve `frontend/dist/` and reverse-proxy `/api/` and `/health` to `127.0.0.1:4000`.
6. Add HTTPS (ACM + ALB, or Let's Encrypt/Certbot on the instance) and set `NODE_ENV=production` so cookies get the `Secure` flag.
7. Then proceed with Secrets Manager, CloudWatch, CloudTrail, KMS, and WAF as outlined in section 14.

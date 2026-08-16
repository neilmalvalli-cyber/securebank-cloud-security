import React from 'react';
import { Link } from 'react-router-dom';
import { IconShield, IconLock, IconGauge, IconAlert, IconCheck } from '../components/Icons.jsx';

const FEATURES = [
  {
    icon: IconLock,
    title: 'Secure Authentication',
    body: 'Server-enforced sessions, bcrypt password hashing, and brute-force lockouts protect every sign-in.',
  },
  {
    icon: IconGauge,
    title: 'Transaction Monitoring',
    body: 'Every transfer is logged and screened, with anomalies flagged for review in real time.',
  },
  {
    icon: IconShield,
    title: 'Identity Protection',
    body: 'Account numbers, phone, and personal data are masked everywhere except where you need them.',
  },
  {
    icon: IconAlert,
    title: 'Security Alerts',
    body: 'New devices, unusual logins, and suspicious activity surface immediately in your security center.',
  },
];

export default function Landing() {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brand}>
          <div style={styles.brandMark}>
            <IconShield width={18} height={18} stroke="#fff" />
          </div>
          SecureBank
        </div>
        <Link to="/login" className="btn btn-dark">
          Sign in
        </Link>
      </header>

      <section style={styles.hero}>
        <span style={styles.eyebrow}>DEMO · CLOUD SECURITY PORTFOLIO</span>
        <h1 style={styles.h1}>SecureBank</h1>
        <p style={styles.subtitle}>Secure digital banking built with security at every layer.</p>
        <div style={{ display: 'flex', gap: 12, marginTop: 30 }}>
          <Link to="/login" className="btn btn-primary" style={{ padding: '13px 26px', fontSize: 15 }}>
            Sign in to your account
          </Link>
        </div>

        <div style={styles.consoleCard}>
          <div style={styles.consoleHeader}>
            <span className="mono" style={styles.consoleDot}>●</span>
            <span className="mono" style={{ fontSize: 12.5, color: 'var(--ink-400)' }}>
              audit_log · live
            </span>
          </div>
          <div className="mono" style={styles.consoleLine}>
            <IconCheck width={14} height={14} stroke="var(--green-600)" /> LOGIN_SUCCESS · session verified · TLS 1.3
          </div>
          <div className="mono" style={styles.consoleLine}>
            <IconCheck width={14} height={14} stroke="var(--green-600)" /> TRANSFER_CREATED · audit event recorded
          </div>
          <div className="mono" style={styles.consoleLine}>
            <IconCheck width={14} height={14} stroke="var(--green-600)" /> PASSWORD · bcrypt hash · 12 rounds
          </div>
        </div>
      </section>

      <section className="landing-features" style={styles.features}>
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card card-pad" style={styles.featureCard}>
            <div style={styles.featureIcon}>
              <Icon width={20} height={20} stroke="var(--blue-500)" />
            </div>
            <h3 style={styles.featureTitle}>{title}</h3>
            <p style={styles.featureBody}>{body}</p>
          </div>
        ))}
      </section>

      <footer style={styles.footer}>
        <p>SecureBank is a demonstration application. No real funds, accounts, or payment systems are involved.</p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background:
      'radial-gradient(1200px 600px at 85% -10%, rgba(46,107,242,0.10), transparent), var(--paper-50)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1160,
    margin: '0 auto',
    padding: '26px 32px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 18,
  },
  brandMark: {
    width: 30,
    height: 30,
    borderRadius: 8,
    background: 'var(--navy-900)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    maxWidth: 780,
    margin: '0 auto',
    padding: '70px 32px 40px',
    textAlign: 'center',
  },
  eyebrow: {
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    color: 'var(--blue-500)',
    fontWeight: 600,
    letterSpacing: '0.08em',
  },
  h1: {
    fontSize: 60,
    fontWeight: 700,
    margin: '18px 0 14px',
    color: 'var(--navy-950)',
  },
  subtitle: {
    fontSize: 19,
    color: 'var(--ink-600)',
    maxWidth: 520,
    margin: '0 auto',
    lineHeight: 1.5,
  },
  consoleCard: {
    marginTop: 48,
    background: 'var(--navy-950)',
    borderRadius: 16,
    padding: '20px 24px',
    textAlign: 'left',
    boxShadow: '0 24px 60px -20px rgba(10,23,48,0.45)',
  },
  consoleHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    paddingBottom: 12,
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  consoleDot: {
    color: 'var(--green-600)',
    fontSize: 10,
  },
  consoleLine: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
    padding: '6px 0',
  },
  features: {
    maxWidth: 1160,
    margin: '30px auto 0',
    padding: '30px 32px 80px',
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 18,
  },
  featureCard: {
    textAlign: 'left',
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: 'var(--blue-100)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  featureTitle: {
    fontSize: 15.5,
    fontWeight: 700,
    marginBottom: 8,
  },
  featureBody: {
    fontSize: 13.5,
    color: 'var(--ink-600)',
    lineHeight: 1.55,
  },
  footer: {
    textAlign: 'center',
    padding: '0 32px 50px',
    fontSize: 12.5,
    color: 'var(--ink-400)',
  },
};

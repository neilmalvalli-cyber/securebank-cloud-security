import React from 'react';
import { Link } from 'react-router-dom';
import { IconLock, IconGauge, IconShield, IconAlert, IconCheck } from '../components/Icons.jsx';
import markUrl from '../assets/mark.png';

const FEATURES = [
  {
    icon: IconLock,
    title: 'Secure authentication',
    body: 'Server-enforced sessions, bcrypt password hashing, and automatic lockouts after repeated failed attempts.',
  },
  {
    icon: IconGauge,
    title: 'Transaction monitoring',
    body: 'Every transfer is validated server-side and written to an append-only audit log.',
  },
  {
    icon: IconShield,
    title: 'Identity protection',
    body: 'Account numbers, phone, and personal data are masked everywhere except where you need them.',
  },
  {
    icon: IconAlert,
    title: 'Security alerts',
    body: 'New devices, unusual logins and suspicious activity surface immediately in your security center.',
  },
];

const TRUST = ['256-bit TLS 1.3', 'bcrypt · 12 rounds', 'HttpOnly sessions', 'Full audit trail'];

export default function Landing() {
  return (
    <div style={styles.page}>
      <div style={styles.grid} aria-hidden="true" />
      <div style={{ ...styles.glow, right: -300, top: -260 }} />
      <div style={{ ...styles.glow, left: -240, bottom: -200, background: 'radial-gradient(circle, rgba(21,101,255,0.2), transparent 65%)' }} />

      <header style={styles.header}>
        <div style={styles.brand}>
          <img src={markUrl} alt="" style={{ width: 30, height: 37, objectFit: 'contain' }} />
          <span>
            Secure<span style={{ color: 'var(--blue-500)' }}>Bank</span>
          </span>
        </div>
        <Link to="/login" className="btn btn-primary">
          Sign in
        </Link>
      </header>

      <section style={styles.hero} className="animate-in">
        <span style={styles.eyebrow}>Private &amp; business banking</span>
        <h1 style={styles.h1}>
          Your Security.
          <br />
          Our Priority.
        </h1>
        <p style={styles.sub}>
          SecureBank is a full-stack demonstration of secure account management — hardened authentication,
          monitored transactions, and a transparent audit trail.
        </p>
        <div style={styles.ctaRow}>
          <Link to="/login" className="btn btn-primary" style={{ height: 48, padding: '0 26px', fontSize: 15 }}>
            Sign in to your account
          </Link>
          <a href="#features" className="btn btn-ghost" style={{ height: 48, padding: '0 22px', fontSize: 15 }}>
            Explore the platform
          </a>
        </div>
        <div style={styles.trust}>
          {TRUST.map((t) => (
            <span key={t} style={styles.trustItem}>
              <IconCheck width={13} height={13} stroke="var(--green-300)" /> {t}
            </span>
          ))}
        </div>
      </section>

      <section id="features" className="landing-features" style={styles.features}>
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card card-pad card-hover" style={{ textAlign: 'left' }}>
            <div style={styles.featureIcon}>
              <Icon width={19} height={19} stroke="var(--blue-400)" />
            </div>
            <h3 style={styles.featureTitle}>{title}</h3>
            <p style={styles.featureBody}>{body}</p>
          </div>
        ))}
      </section>

      <footer style={styles.footer}>
        SecureBank is a demonstration application. No real funds, accounts, or payment systems are involved.
      </footer>
    </div>
  );
}

const styles = {
  page: {
    position: 'relative',
    minHeight: '100vh',
    overflow: 'hidden',
    background: 'linear-gradient(160deg, #0B1725 0%, #0D2033 50%, #0B1725 100%)',
  },
  grid: {
    position: 'absolute',
    inset: 0,
    opacity: 0.4,
    backgroundImage:
      'linear-gradient(rgba(66,165,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(66,165,255,0.06) 1px, transparent 1px)',
    backgroundSize: '56px 56px',
  },
  glow: {
    position: 'absolute',
    width: 640,
    height: 640,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,180,255,0.16), transparent 62%)',
    pointerEvents: 'none',
  },
  header: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1120,
    margin: '0 auto',
    padding: '24px 32px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 11,
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 18,
    color: 'var(--text-hi)',
    letterSpacing: '-0.02em',
  },
  hero: {
    position: 'relative',
    maxWidth: 780,
    margin: '0 auto',
    padding: '64px 32px 40px',
    textAlign: 'center',
  },
  eyebrow: {
    color: 'var(--blue-400)',
    fontSize: 11.5,
    fontWeight: 600,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
  },
  h1: {
    fontSize: 'clamp(38px, 6vw, 60px)',
    fontWeight: 700,
    letterSpacing: '-0.04em',
    lineHeight: 1.06,
    color: 'var(--text-hi)',
    margin: '20px 0 18px',
  },
  sub: {
    fontSize: 'clamp(15px, 1.6vw, 17px)',
    color: 'var(--text-mid)',
    maxWidth: 540,
    margin: '0 auto',
    lineHeight: 1.6,
  },
  ctaRow: { display: 'flex', gap: 12, marginTop: 30, justifyContent: 'center', flexWrap: 'wrap' },
  trust: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 22px', marginTop: 30 },
  trustItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    fontSize: 12,
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-mid)',
  },
  features: {
    position: 'relative',
    maxWidth: 1120,
    margin: '20px auto 0',
    padding: '30px 32px 70px',
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 18,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: 'rgba(21,101,255,0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  featureTitle: { fontSize: 15, fontWeight: 700, marginBottom: 8 },
  featureBody: { fontSize: 13, color: 'var(--text-mid)', lineHeight: 1.6 },
  footer: {
    position: 'relative',
    textAlign: 'center',
    padding: '0 32px 50px',
    fontSize: 12,
    color: 'var(--text-dim)',
  },
};

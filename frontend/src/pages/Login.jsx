import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { ApiError, friendlyMessage } from '../services/api.js';
import { IconEye, IconEyeOff, IconCheck } from '../components/Icons.jsx';
import markUrl from '../assets/mark.png';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  function validate() {
    const errors = {};
    if (!email.trim()) errors.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Password is required.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSigningIn(true);
    try {
      const user = await login(email.trim(), password);
      // Remember the intended destination; the welcome screen forwards to it.
      const redirectTo = location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate('/welcome', { replace: true, state: { from: redirectTo } });
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || (err.status >= 400 && err.status < 500))) {
        // Auth failures: show the backend's (safe, generic) message inline.
        setFormError(err.status === 401 ? err.message : friendlyMessage(err));
      } else {
        setFormError(friendlyMessage(err));
      }
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <div style={styles.page} className="login-page">
      {/* Brand panel */}
      <div style={styles.brandPanel} className="login-aside">
        <div style={styles.grid} aria-hidden="true" />
        <div style={{ ...styles.glow, right: -260, top: -220, background: 'radial-gradient(circle, rgba(0,180,255,0.26), transparent 62%)' }} />
        <div style={{ ...styles.glow, left: -160, bottom: -180, background: 'radial-gradient(circle, rgba(21,101,255,0.22), transparent 65%)' }} />

        <Link to="/" style={styles.brand}>
          <img src={markUrl} alt="" style={{ width: 34, height: 42, objectFit: 'contain' }} />
          <span>
            Secure<span style={{ color: 'var(--blue-600)' }}>Bank</span>
          </span>
        </Link>

        <div style={styles.brandBody}>
          <div style={styles.eyebrow}>Private &amp; business banking</div>
          <h1 style={styles.brandHeadline}>
            Your Security.
            <br />
            Our Priority.
          </h1>
          <p style={styles.brandCopy}>
            Balances, transfers and cards in one protected place — server-enforced sessions,
            continuous audit logging and brute-force lockouts.
          </p>
          <div style={styles.stats}>
            <div>
              <div className="mono" style={styles.statValue}>256-bit</div>
              <div style={styles.statLabel}>TLS in transit</div>
            </div>
            <div style={styles.statDivider} />
            <div>
              <div className="mono" style={styles.statValue}>bcrypt</div>
              <div style={styles.statLabel}>12-round hashing</div>
            </div>
          </div>

          <div style={styles.cardStack} className="login-cardstack" aria-hidden="true">
            <div style={{ ...styles.miniCard, ...styles.miniCardA }}>
              <div style={styles.miniCardLabel}>SECUREBANK</div>
              <div className="mono" style={styles.miniCardNum}>•••• 4821</div>
              <div className="mono" style={styles.miniCardExp}>09 / 29</div>
            </div>
            <div style={{ ...styles.miniCard, ...styles.miniCardB }}>
              <div style={styles.miniCardLabel}>PLATINUM DEBIT</div>
              <div className="mono" style={styles.miniCardNum}>•••• 7745</div>
              <div className="mono" style={styles.miniCardExp}>04 / 31</div>
            </div>
          </div>
        </div>

        <div style={styles.brandFoot}>Server-side session authentication · full audit trail</div>
      </div>

      {/* Form panel */}
      <div style={styles.formPanel}>
        <div style={styles.formCard} className="animate-in">
          <h2 style={styles.formTitle}>Sign in</h2>
          <p style={styles.formSub}>Welcome back. Your session is encrypted in transit.</p>

          <form onSubmit={handleSubmit} noValidate style={{ marginTop: 26 }}>
            <div className="field">
              <label htmlFor="email">Email or customer ID</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={signingIn}
                aria-invalid={!!fieldErrors.email}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={signingIn}
                  aria-invalid={!!fieldErrors.password || !!formError}
                  style={{ width: '100%', paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={styles.eyeToggle}
                >
                  {showPassword ? <IconEyeOff width={18} height={18} /> : <IconEye width={18} height={18} />}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
              {formError && !fieldErrors.password && (
                <span className="field-error" role="alert">
                  {formError}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setKeepSignedIn((v) => !v)}
              style={styles.checkRow}
              aria-pressed={keepSignedIn}
            >
              <span style={{ ...styles.checkbox, ...(keepSignedIn ? styles.checkboxOn : {}) }}>
                {keepSignedIn && <IconCheck width={12} height={12} stroke="#fff" />}
              </span>
              Keep me signed in on this device
            </button>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={signingIn}
              style={{ marginTop: 20, height: 50, fontSize: 15 }}
            >
              {signingIn ? (
                <>
                  <span className="spinner" /> Verifying…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <div style={styles.securityNote}>
            <IconCheck width={14} height={14} stroke="var(--green-300)" />
            Sessions are server-enforced and end automatically after 30 minutes of inactivity.
          </div>

          <div style={styles.demoBox}>
            <p style={styles.demoTitle}>Demo credentials</p>
            <p className="mono demo-line" style={styles.demoLine}>neil.malvalli@securebank.test / SecurePass123!</p>
            <p className="mono demo-line" style={styles.demoLine}>admin@securebank.test / AdminPass123!</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(430px, 1fr))',
    background: '#0d1b2a',
  },
  brandPanel: {
    position: 'relative',
    overflow: 'hidden',
    background: 'linear-gradient(140deg, #14304F 0%, #0D1B2A 55%, #091420 100%)',
    padding: 'clamp(32px, 4vw, 56px)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 40,
  },
  grid: {
    position: 'absolute',
    inset: 0,
    opacity: 0.5,
    backgroundImage:
      'linear-gradient(rgba(66,165,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(66,165,255,0.07) 1px, transparent 1px)',
    backgroundSize: '56px 56px',
    animation: 'driftGrid 26s linear infinite',
  },
  glow: {
    position: 'absolute',
    width: 560,
    height: 560,
    borderRadius: '50%',
    pointerEvents: 'none',
  },
  brand: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 20,
    color: 'var(--text-hi)',
    letterSpacing: '-0.02em',
  },
  brandBody: {
    position: 'relative',
  },
  eyebrow: {
    color: 'var(--blue-400)',
    fontSize: 11.5,
    fontWeight: 600,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    marginBottom: 18,
  },
  brandHeadline: {
    color: 'var(--text-hi)',
    fontSize: 'clamp(34px, 3.6vw, 50px)',
    lineHeight: 1.08,
    fontWeight: 700,
    letterSpacing: '-0.035em',
  },
  brandCopy: {
    color: 'var(--text-mid)',
    fontSize: 15,
    lineHeight: 1.65,
    marginTop: 20,
    maxWidth: 400,
  },
  stats: {
    display: 'flex',
    gap: 28,
    marginTop: 34,
    alignItems: 'center',
  },
  statValue: {
    color: 'var(--text-hi)',
    fontSize: 21,
    fontWeight: 600,
  },
  statLabel: {
    color: 'var(--text-dim)',
    fontSize: 12,
    marginTop: 5,
  },
  statDivider: {
    width: 1,
    alignSelf: 'stretch',
    background: 'rgba(255,255,255,0.1)',
  },
  cardStack: {
    position: 'relative',
    height: 200,
    marginTop: 36,
    maxWidth: 320,
  },
  miniCard: {
    position: 'absolute',
    width: 216,
    height: 136,
    borderRadius: 12,
    padding: 18,
    boxShadow: '0 30px 60px -20px rgba(0,0,0,0.65)',
  },
  miniCardA: {
    left: 0,
    top: 0,
    background: 'linear-gradient(150deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))',
    border: '1px solid rgba(255,255,255,0.16)',
    backdropFilter: 'blur(14px)',
    animation: 'floatA 7s ease-in-out infinite',
  },
  miniCardB: {
    left: 46,
    top: 58,
    background: 'linear-gradient(150deg, #1565FF, #0A2F7A)',
    border: '1px solid rgba(255,255,255,0.14)',
    animation: 'floatB 8s ease-in-out infinite',
  },
  miniCardLabel: {
    color: 'rgba(248,250,252,0.78)',
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: '0.14em',
  },
  miniCardNum: {
    color: '#f8fafc',
    fontSize: 15,
    letterSpacing: '0.14em',
    marginTop: 40,
  },
  miniCardExp: {
    color: 'rgba(248,250,252,0.55)',
    fontSize: 10,
    marginTop: 8,
  },
  brandFoot: {
    position: 'relative',
    color: 'var(--text-dim)',
    fontSize: 12,
  },
  formPanel: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    background: '#0d1b2a',
  },
  formCard: {
    width: '100%',
    maxWidth: 396,
    borderRadius: 14,
    padding: '34px 32px',
    background: 'var(--bg-surface-2)',
    border: '1px solid rgba(255,255,255,0.09)',
    boxShadow: '0 40px 80px -40px rgba(0,0,0,0.8)',
  },
  formTitle: {
    fontSize: 27,
    fontWeight: 700,
    letterSpacing: '-0.03em',
    color: 'var(--text-hi)',
  },
  formSub: {
    color: 'var(--text-mid)',
    fontSize: 14,
    marginTop: 8,
  },
  eyeToggle: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: 'var(--text-low)',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
  },
  checkRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    color: '#cbd5e1',
    fontSize: 13,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    border: '1px solid rgba(255,255,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'background 0.16s ease, border-color 0.16s ease',
  },
  checkboxOn: {
    background: 'var(--blue-600)',
    borderColor: 'var(--blue-600)',
  },
  securityNote: {
    display: 'flex',
    gap: 8,
    alignItems: 'flex-start',
    marginTop: 22,
    padding: '11px 13px',
    borderRadius: 10,
    background: 'rgba(34,197,94,0.08)',
    border: '1px solid rgba(34,197,94,0.2)',
    color: 'var(--green-300)',
    fontSize: 12,
    lineHeight: 1.5,
  },
  demoBox: {
    marginTop: 18,
    padding: '13px 15px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border)',
    borderRadius: 10,
  },
  demoTitle: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'var(--text-dim)',
    marginBottom: 7,
  },
  demoLine: {
    fontSize: 11.5,
    color: 'var(--text-mid)',
    lineHeight: 1.8,
    overflowWrap: 'anywhere',
  },
};

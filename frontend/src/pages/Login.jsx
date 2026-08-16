import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { ApiError } from '../services/api.js';
import { IconShield, IconEye, IconEyeOff } from '../components/Icons.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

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

    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      const redirectTo = location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setFormError('Too many login attempts. Please wait a few minutes before trying again.');
      } else if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page} className="login-page">
      <div style={styles.left}>
        <Link to="/" style={styles.brand}>
          <div style={styles.brandMark}>
            <IconShield width={18} height={18} stroke="#fff" />
          </div>
          SecureBank
        </Link>

        <div style={styles.formWrap}>
          <h1 style={styles.h1}>Sign in</h1>
          <p style={styles.sub}>Enter your credentials to access your account.</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading}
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
                  disabled={loading}
                  style={{ paddingRight: 42 }}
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
            </div>

            {formError && (
              <div role="alert" style={styles.formError}>
                {formError}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 6, padding: '12px' }}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div style={styles.demoBox}>
            <p style={styles.demoTitle}>Demo credentials</p>
            <p className="mono" style={styles.demoLine}>neil.malvalli@securebank.test / SecurePass123!</p>
            <p className="mono" style={styles.demoLine}>admin@securebank.test / AdminPass123!</p>
          </div>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.rightContent}>
          <h2 style={styles.rightTitle}>Every session, verified.</h2>
          <p style={styles.rightBody}>
            Authentication is enforced entirely on the server: hashed passwords, HttpOnly session cookies, and
            automatic lockouts after repeated failed attempts.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
  },
  left: {
    display: 'flex',
    flexDirection: 'column',
    padding: '40px 56px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 17,
    color: 'var(--navy-950)',
  },
  brandMark: {
    width: 28,
    height: 28,
    borderRadius: 8,
    background: 'var(--navy-900)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formWrap: {
    maxWidth: 360,
    margin: 'auto',
    width: '100%',
    padding: '40px 0',
  },
  h1: {
    fontSize: 28,
    marginBottom: 8,
    color: 'var(--navy-950)',
  },
  sub: {
    color: 'var(--ink-600)',
    fontSize: 14,
    marginBottom: 28,
  },
  eyeToggle: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: 'var(--ink-400)',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
  },
  formError: {
    background: 'var(--red-100)',
    color: 'var(--red-600)',
    fontSize: 13.5,
    padding: '10px 12px',
    borderRadius: 8,
    marginBottom: 16,
  },
  demoBox: {
    marginTop: 28,
    padding: '14px 16px',
    background: 'var(--paper-100)',
    borderRadius: 10,
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--ink-600)',
    marginBottom: 6,
  },
  demoLine: {
    fontSize: 12.5,
    color: 'var(--ink-600)',
    lineHeight: 1.7,
  },
  right: {
    background: 'linear-gradient(160deg, var(--navy-950), var(--navy-800))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 56,
  },
  rightContent: {
    maxWidth: 380,
    color: '#fff',
  },
  rightTitle: {
    fontSize: 30,
    marginBottom: 16,
  },
  rightBody: {
    fontSize: 15,
    lineHeight: 1.6,
    color: 'rgba(255,255,255,0.7)',
  },
};

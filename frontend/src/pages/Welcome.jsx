import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import markUrl from '../assets/mark.png';

/**
 * Post-authentication welcome transition (handoff screen 2).
 * Plays a ~3.4s sequence, then redirects to the app. firstName comes
 * from the authenticated user object - never hardcoded. Honors
 * prefers-reduced-motion by skipping the sequence.
 */
export default function Welcome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [phase, setPhase] = useState(0);

  const destination = user?.role === 'admin' ? '/admin' : '/dashboard';
  const firstName = user?.fullName ? user.fullName.trim().split(/\s+/)[0] : '';

  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reduceMotion) {
      const t = setTimeout(() => navigate(destination, { replace: true }), 600);
      return () => clearTimeout(t);
    }
    const timers = [
      setTimeout(() => setPhase(1), 750),
      setTimeout(() => setPhase(2), 1250),
      setTimeout(() => setPhase(3), 1800),
      setTimeout(() => setPhase(4), 2000),
      setTimeout(() => navigate(destination, { replace: true }), 3400),
    ];
    return () => timers.forEach(clearTimeout);
  }, [navigate, destination, reduceMotion]);

  return (
    <div style={styles.page}>
      <div style={styles.grid} aria-hidden="true" />

      <div style={styles.stack} role="status" aria-live="polite">
        <div style={styles.markWrap}>
          {!reduceMotion && (
            <>
              <span style={{ ...styles.ring, animationDelay: '0.5s' }} />
              <span style={{ ...styles.ring, animationDelay: '0.9s', borderColor: 'rgba(66,165,255,0.22)' }} />
              <span style={styles.glow} />
            </>
          )}
          <img src={markUrl} alt="SecureBank" style={styles.mark} />
        </div>

        <div style={{ ...styles.wordmark, ...fade(phase >= 1 || reduceMotion) }}>
          Secure<span style={{ color: 'var(--blue-500)' }}>Bank</span>
        </div>

        <div style={{ ...styles.headline, ...fade(phase >= 2 || reduceMotion) }}>
          {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        </div>

        <div style={{ ...styles.sub, ...fade(phase >= 3 || reduceMotion) }}>Your account is ready.</div>

        <div style={{ ...styles.progressTrack, ...fade(phase >= 4 || reduceMotion) }}>
          <span style={styles.progressFill} />
        </div>
      </div>
    </div>
  );
}

function fade(on) {
  return {
    opacity: on ? 1 : 0,
    transform: on ? 'translateY(0)' : 'translateY(10px)',
    transition: 'opacity 0.7s cubic-bezier(.16,.84,.28,1), transform 0.7s cubic-bezier(.16,.84,.28,1)',
  };
}

const styles = {
  page: {
    position: 'relative',
    minHeight: '100vh',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(150deg, #14304F, #0D1B2A 55%, #071220)',
  },
  grid: {
    position: 'absolute',
    inset: 0,
    opacity: 0.45,
    backgroundImage:
      'linear-gradient(rgba(66,165,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(66,165,255,0.07) 1px, transparent 1px)',
    backgroundSize: '56px 56px',
    animation: 'driftGrid 26s linear infinite',
  },
  stack: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: 24,
  },
  markWrap: {
    position: 'relative',
    width: 160,
    height: 160,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  mark: {
    width: 108,
    height: 133,
    objectFit: 'contain',
    animation: 'markRise 1s cubic-bezier(.16,.84,.28,1) both',
    animationDelay: '0.18s',
    position: 'relative',
    zIndex: 2,
  },
  ring: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: '50%',
    border: '1px solid rgba(66,165,255,0.35)',
    animation: 'ringOut 2.2s ease-out both',
  },
  glow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(21,101,255,0.35), rgba(21,101,255,0) 65%)',
    animation: 'fadeIn 1s ease both',
    animationDelay: '0.35s',
  },
  wordmark: {
    fontFamily: 'var(--font-display)',
    fontSize: 22,
    fontWeight: 600,
    color: 'var(--text-hi)',
    letterSpacing: '-0.01em',
    marginTop: 6,
  },
  headline: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(30px, 6vw, 44px)',
    fontWeight: 700,
    letterSpacing: '-0.03em',
    color: 'var(--text-hi)',
    marginTop: 18,
  },
  sub: {
    fontSize: 16,
    color: 'var(--text-mid)',
    marginTop: 10,
  },
  progressTrack: {
    width: 220,
    height: 3,
    borderRadius: 3,
    background: 'rgba(255,255,255,0.08)',
    marginTop: 30,
    overflow: 'hidden',
  },
  progressFill: {
    display: 'block',
    width: '45%',
    height: '100%',
    borderRadius: 3,
    background: 'linear-gradient(90deg, #1565FF, #00B4FF)',
    animation: 'sheen 1.1s ease-in-out infinite',
  },
};

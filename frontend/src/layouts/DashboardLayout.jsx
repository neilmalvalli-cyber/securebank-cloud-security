import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { api } from '../services/api.js';
import {
  IconGrid,
  IconList,
  IconSend,
  IconUser,
  IconLock,
  IconAlert,
  IconClipboard,
  IconGauge,
  IconLogout,
  IconMenu,
  IconX,
  IconBell,
  IconChevronRight,
} from '../components/Icons.jsx';
import markUrl from '../assets/mark.png';

const NAV_SECTIONS = [
  {
    label: 'Banking',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: IconGrid, end: true },
      { to: '/transactions', label: 'Transactions', icon: IconList, countKey: 'transactions' },
      { to: '/transfer', label: 'Transfer money', icon: IconSend },
    ],
  },
  {
    label: 'Security',
    items: [
      { to: '/security', label: 'Security center', icon: IconLock, end: true },
      { to: '/security/alerts', label: 'Security alerts', icon: IconAlert, countKey: 'alerts' },
      { to: '/profile', label: 'Profile', icon: IconUser },
    ],
  },
];

const ADMIN_SECTION = {
  label: 'Administration',
  items: [
    { to: '/admin', label: 'Admin dashboard', icon: IconGauge, end: true },
    { to: '/admin/audit-logs', label: 'Audit logs', icon: IconClipboard },
  ],
};

const TITLES = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/transfer': 'Transfer money',
  '/profile': 'Profile',
  '/security': 'Security center',
  '/security/alerts': 'Security alerts',
  '/admin': 'Admin security dashboard',
  '/admin/audit-logs': 'Audit logs',
};

// Small module-level cache so navigating between pages doesn't refetch
// the sidebar summary on every mount. Cleared on logout via useAuth.
let summaryCache = null;

function protectionScore(security) {
  if (!security) return null;
  let score = 68;
  if (security.mfaEnabled) score += 20;
  if (Number.isFinite(security.passwordAgeDays)) {
    if (security.passwordAgeDays <= 90) score += 12;
    else if (security.passwordAgeDays <= 180) score += 6;
  }
  if (security.accountProtectionStatus === 'Strong') score += 4;
  return Math.min(score, 100);
}

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [summary, setSummary] = useState(summaryCache);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (summaryCache) return;
    let cancelled = false;
    (async () => {
      try {
        const [tx, security, alerts] = await Promise.all([
          api.get('/transactions?page=1&pageSize=1').catch(() => null),
          api.get('/security').catch(() => null),
          api.get('/security/alerts').catch(() => null),
        ]);
        if (cancelled) return;
        summaryCache = {
          transactions: tx?.pagination?.total ?? null,
          alerts: alerts?.alerts?.length ?? null,
          security,
        };
        setSummary(summaryCache);
      } catch {
        /* sidebar summary is non-critical */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    summaryCache = null;
    await logout();
    navigate('/login', { replace: true });
  };

  const navItemClass = ({ isActive }) => `sb-nav-item${isActive ? ' active' : ''}`;
  const counts = { transactions: summary?.transactions, alerts: summary?.alerts };
  const score = protectionScore(summary?.security);
  const filledSegments = score != null ? Math.round(score / 10) : 0;
  const pageTitle = TITLES[location.pathname] || 'SecureBank';
  const unread = summary?.alerts && summary.alerts > 0;

  const sections = user?.role === 'admin' ? [...NAV_SECTIONS, ADMIN_SECTION] : NAV_SECTIONS;

  const sidebar = (
    <aside className={`sb-sidebar${mobileOpen ? ' open' : ''}`}>
      <div className="sb-brand">
        <img src={markUrl} alt="" />
        <div>
          <div className="sb-wordmark">
            Secure<span style={{ color: 'var(--blue-500)' }}>Bank</span>
          </div>
          <div className="sb-tagline">YOUR SECURITY. OUR PRIORITY.</div>
        </div>
        <button className="sb-hamburger" style={{ marginLeft: 'auto', border: 'none', background: 'none' }} onClick={() => setMobileOpen(false)} aria-label="Close menu">
          <IconX width={18} height={18} />
        </button>
      </div>

      <nav className="sb-nav">
        {sections.map((section) => (
          <React.Fragment key={section.label}>
            <p className="sb-nav-label">{section.label}</p>
            {section.items.map(({ to, label, icon: Icon, end, countKey }) => (
              <NavLink key={to} to={to} end={end} className={navItemClass}>
                <Icon />
                {label}
                {countKey && counts[countKey] != null && (
                  <span className="sb-count">{counts[countKey]}</span>
                )}
              </NavLink>
            ))}
          </React.Fragment>
        ))}
      </nav>

      <div className="sb-footer">
        <div className="sb-security">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--text-dim)' }}>
              ACCOUNT PROTECTION
            </span>
            <span className="mono" style={{ fontSize: 12, color: 'var(--text-hi)' }}>
              {score != null ? `${score}/100` : '—'}
            </span>
          </div>
          <div className="sb-meter">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} className={i < filledSegments ? 'on' : ''} />
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <StatusLine
              ok={summary?.security?.mfaEnabled}
              text={summary?.security?.mfaEnabled ? 'Two-factor authentication active' : 'Two-factor authentication off'}
            />
            {summary?.security?.accountProtectionStatus && (
              <StatusLine ok text={`Protection status: ${summary.security.accountProtectionStatus}`} />
            )}
          </div>
          <NavLink to="/security" className="btn btn-dark" style={{ width: '100%', marginTop: 12, height: 34, fontSize: 12.5 }}>
            Review security
          </NavLink>
        </div>

        <button className="sb-userbtn" onClick={() => navigate('/profile')}>
          <div className="sb-avatar">{(user?.fullName || 'U').charAt(0)}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-hi)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.fullName}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.email}
            </p>
          </div>
          <IconChevronRight width={15} height={15} stroke="var(--text-dim)" />
        </button>

        <button className="sb-signout" onClick={handleLogout}>
          <IconLogout width={16} height={16} /> Sign out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="sb-shell">
      {sidebar}
      {mobileOpen && <div className="sb-overlay" onClick={() => setMobileOpen(false)} />}

      <div className="sb-main">
        <header className="sb-topbar">
          <button className="sb-hamburger" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <IconMenu width={18} height={18} />
          </button>
          <span className="sb-topbar-title">{pageTitle}</span>
          <div style={{ flex: 1 }} />
          <span className="sb-session">Session verified</span>
          <NavLink
            to="/security/alerts"
            aria-label={unread ? 'Security alerts (unread)' : 'Security alerts'}
            style={{ position: 'relative', display: 'flex', color: 'var(--text-mid)' }}
          >
            <IconBell width={18} height={18} />
            {unread && (
              <span
                style={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: 'var(--red-500)',
                  border: '1.5px solid var(--bg-base)',
                }}
              />
            )}
          </NavLink>
        </header>

        <div className="sb-inner">
          <div key={location.pathname} className="animate-in">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusLine({ ok, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: 'var(--text-mid)' }}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          flexShrink: 0,
          background: ok ? 'var(--green-500)' : 'var(--amber-500)',
        }}
      />
      {text}
    </div>
  );
}

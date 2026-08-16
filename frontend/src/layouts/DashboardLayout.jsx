import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import {
  IconShield,
  IconGrid,
  IconList,
  IconSend,
  IconUser,
  IconLock,
  IconAlert,
  IconClipboard,
  IconGauge,
  IconLogout,
} from '../components/Icons.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: IconGrid },
  { to: '/transactions', label: 'Transactions', icon: IconList },
  { to: '/transfer', label: 'Transfer money', icon: IconSend },
  { to: '/profile', label: 'Profile', icon: IconUser },
  { to: '/security', label: 'Security center', icon: IconLock },
  { to: '/security/alerts', label: 'Security alerts', icon: IconAlert },
];

const ADMIN_ITEMS = [
  { to: '/admin', label: 'Admin dashboard', icon: IconGauge },
  { to: '/admin/audit-logs', label: 'Audit logs', icon: IconClipboard },
];

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandMark}>
            <IconShield width={20} height={20} stroke="#fff" />
          </div>
          <span style={styles.brandName}>SecureBank</span>
        </div>

        <nav style={styles.nav}>
          <p style={styles.navLabel}>Banking</p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              style={({ isActive }) => ({ ...styles.navItem, ...(isActive ? styles.navItemActive : {}) })}
            >
              <Icon width={18} height={18} />
              {label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <>
              <p style={{ ...styles.navLabel, marginTop: 20 }}>Administration</p>
              {ADMIN_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  style={({ isActive }) => ({ ...styles.navItem, ...(isActive ? styles.navItemActive : {}) })}
                >
                  <Icon width={18} height={18} />
                  {label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div style={styles.userCard}>
          <div style={styles.avatar}>{(user?.fullName || 'U').charAt(0)}</div>
          <div style={{ minWidth: 0 }}>
            <p style={styles.userName}>{user?.fullName}</p>
            <p style={styles.userEmail}>{user?.email}</p>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn} aria-label="Log out" title="Log out">
            <IconLogout width={17} height={17} />
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        <div style={styles.mainInner}>{children}</div>
      </main>
    </div>
  );
}

const styles = {
  shell: {
    display: 'flex',
    minHeight: '100vh',
  },
  sidebar: {
    width: 252,
    flexShrink: 0,
    background: 'linear-gradient(180deg, var(--navy-950), var(--navy-900))',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    padding: '22px 16px',
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '4px 8px 26px',
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 9,
    background: 'var(--blue-500)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 17,
    letterSpacing: '-0.01em',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    flex: 1,
    overflowY: 'auto',
  },
  navLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'rgba(255,255,255,0.38)',
    padding: '10px 12px 6px',
    fontWeight: 600,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 11,
    padding: '10px 12px',
    borderRadius: 9,
    fontSize: 14,
    fontWeight: 500,
    color: 'rgba(255,255,255,0.7)',
  },
  navItemActive: {
    background: 'rgba(255,255,255,0.08)',
    color: '#fff',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px',
    borderTop: '1px solid rgba(255,255,255,0.08)',
    marginTop: 10,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: 'var(--navy-700)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 14,
    flexShrink: 0,
  },
  userName: {
    fontSize: 13.5,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userEmail: {
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.45)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  logoutBtn: {
    background: 'transparent',
    border: 'none',
    color: 'rgba(255,255,255,0.6)',
    cursor: 'pointer',
    padding: 6,
    borderRadius: 6,
    flexShrink: 0,
  },
  main: {
    flex: 1,
    minWidth: 0,
  },
  mainInner: {
    maxWidth: 1160,
    margin: '0 auto',
    padding: '32px 36px 60px',
  },
};

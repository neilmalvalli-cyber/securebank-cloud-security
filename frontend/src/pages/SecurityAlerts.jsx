import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api, friendlyMessage } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconAlert, IconShield } from '../components/Icons.jsx';

export default function SecurityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get('/security/alerts');
        if (!cancelled) setAlerts(data.alerts);
      } catch (err) {
        if (!cancelled) setError(friendlyMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="page-head">
        <h1 className="page-title">Security alerts</h1>
        <p className="page-subtitle">
          Notable events on your account — new devices, unusual logins, and unusual transactions.
        </p>
      </div>

      {error && <div className="card card-pad" style={{ color: 'var(--red-300)', fontSize: 13 }}>{error}</div>}

      {loading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="card card-pad">
              <div className="skeleton skeleton-line" style={{ width: '55%', height: 16 }} />
              <div className="skeleton skeleton-line" style={{ width: '32%', marginTop: 12 }} />
            </div>
          ))}
        </div>
      )}

      {!loading && !error && alerts.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">
              <IconShield width={20} height={20} />
            </div>
            <p className="empty-title">No security alerts</p>
            <p className="empty-body">Your account looks secure. We'll notify you here if anything changes.</p>
          </div>
        </div>
      )}

      {!loading && !error && alerts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {alerts.map((a) => (
            <div key={a.id} className="card card-pad card-hover" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ ...styles.icon, background: severityBg(a.severity) }}>
                <IconAlert width={17} height={17} stroke={severityColor(a.severity)} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>{a.message}</p>
                  <span className={`badge ${severityBadge(a.severity)}`}>{a.severity}</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 6 }}>
                  {a.eventType} · {formatDate(a.createdAt)} {a.ipAddress ? `· ${a.ipAddress}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

function severityColor(s) {
  if (s === 'high') return 'var(--red-300)';
  if (s === 'medium') return 'var(--amber-300)';
  if (s === 'low') return 'var(--blue-400)';
  return 'var(--text-mid)';
}
function severityBg(s) {
  if (s === 'high') return 'rgba(239,68,68,0.13)';
  if (s === 'medium') return 'rgba(245,165,36,0.13)';
  if (s === 'low') return 'rgba(21,101,255,0.14)';
  return 'rgba(255,255,255,0.05)';
}
function severityBadge(s) {
  if (s === 'high') return 'badge-red';
  if (s === 'medium') return 'badge-amber';
  if (s === 'low') return 'badge-blue';
  return 'badge-gray';
}

const styles = {
  icon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
};

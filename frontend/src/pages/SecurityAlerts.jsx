import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconAlert } from '../components/Icons.jsx';

export default function SecurityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.get('/security/alerts');
        setAlerts(data.alerts);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: 24, color: 'var(--navy-950)', marginBottom: 4 }}>Security alerts</h1>
      <p style={{ color: 'var(--ink-600)', fontSize: 14, marginBottom: 22 }}>
        Notable events on your account — new devices, unusual logins, and unusual transactions.
      </p>

      {loading && <p style={{ color: 'var(--ink-400)' }}>Loading alerts…</p>}

      {!loading && alerts.length === 0 && (
        <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--ink-400)' }}>
          No security alerts. Your account looks secure.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {alerts.map((a) => (
          <div key={a.id} className="card card-pad" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{ ...styles.iconWrap, background: severityBg(a.severity) }}>
              <IconAlert width={18} height={18} stroke={severityColor(a.severity)} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <p style={{ fontSize: 14.5, fontWeight: 600 }}>{a.message}</p>
                <span className={`badge ${severityBadge(a.severity)}`}>{a.severity}</span>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--ink-400)', marginTop: 6 }}>
                {a.eventType} · {formatDate(a.createdAt)} {a.ipAddress ? `· ${a.ipAddress}` : ''}
              </p>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

function severityColor(severity) {
  if (severity === 'high') return 'var(--red-600)';
  if (severity === 'medium') return 'var(--amber-600)';
  if (severity === 'low') return 'var(--blue-500)';
  return 'var(--ink-400)';
}
function severityBg(severity) {
  if (severity === 'high') return 'var(--red-100)';
  if (severity === 'medium') return 'var(--amber-100)';
  if (severity === 'low') return 'var(--blue-100)';
  return 'var(--paper-100)';
}
function severityBadge(severity) {
  if (severity === 'high') return 'badge-red';
  if (severity === 'medium') return 'badge-amber';
  if (severity === 'low') return 'badge-blue';
  return 'badge-gray';
}

const styles = {
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
};

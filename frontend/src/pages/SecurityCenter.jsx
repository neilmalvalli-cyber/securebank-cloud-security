import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import { api } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconLock, IconShield, IconGauge, IconCheck } from '../components/Icons.jsx';

export default function SecurityCenter() {
  const [overview, setOverview] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [overviewData, alertsData] = await Promise.all([api.get('/security'), api.get('/security/alerts')]);
        setOverview(overviewData);
        setAlerts(alertsData.alerts);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: 24, color: 'var(--navy-950)', marginBottom: 4 }}>Security center</h1>
      <p style={{ color: 'var(--ink-600)', fontSize: 14, marginBottom: 22 }}>
        Your account's protection status, recent activity, and security events.
      </p>

      {loading && <p style={{ color: 'var(--ink-400)' }}>Loading security overview…</p>}

      {!loading && overview && (
        <>
          <div className="stat-grid" style={styles.grid}>
            <StatCard
              label="Multi-factor authentication"
              value={overview.mfaEnabled ? 'Enabled' : 'Not enabled'}
              icon={IconLock}
              accent={overview.mfaEnabled ? 'green' : 'amber'}
            />
            <StatCard
              label="Password age"
              value={Number.isFinite(overview.passwordAgeDays) ? `${overview.passwordAgeDays} days` : 'Not available'}
              icon={IconGauge}
              accent="blue"
            />
            <StatCard label="Active sessions" value={overview.activeSessions} icon={IconShield} accent="blue" />
            <StatCard label="Protection status" value={overview.accountProtectionStatus} icon={IconCheck} accent="green" />
          </div>

          <div className="card card-pad" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15.5, marginBottom: 4 }}>Last login</h3>
            <p className="mono" style={{ fontSize: 14, color: 'var(--ink-600)', marginTop: 8 }}>
              {formatDate(overview.lastLoginAt)}
            </p>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: 15.5, marginBottom: 14 }}>Recent security events</h3>
            {alerts.length === 0 && <p style={{ color: 'var(--ink-400)', fontSize: 13.5 }}>No security events recorded.</p>}
            {alerts.map((a) => (
              <div key={a.id} style={styles.eventRow}>
                <div style={{ ...styles.eventDot, background: severityColor(a.severity) }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13.5, fontWeight: 600 }}>{a.message}</p>
                  <p style={{ fontSize: 12, color: 'var(--ink-400)', marginTop: 2 }}>
                    {a.eventType} · {formatDate(a.createdAt)}
                  </p>
                </div>
                <span className={`badge ${severityBadge(a.severity)}`}>{a.severity}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

function severityColor(severity) {
  if (severity === 'high') return 'var(--red-600)';
  if (severity === 'medium') return 'var(--amber-600)';
  if (severity === 'low') return 'var(--blue-500)';
  return 'var(--ink-400)';
}

function severityBadge(severity) {
  if (severity === 'high') return 'badge-red';
  if (severity === 'medium') return 'badge-amber';
  if (severity === 'low') return 'badge-blue';
  return 'badge-gray';
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
    marginBottom: 20,
  },
  eventRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    padding: '12px 0',
    borderBottom: '1px solid var(--line)',
  },
  eventDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    marginTop: 6,
    flexShrink: 0,
  },
};

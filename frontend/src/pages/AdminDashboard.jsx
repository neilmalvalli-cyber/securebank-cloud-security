import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import { api } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconUser, IconAlert, IconCheck, IconGauge, IconShield } from '../components/Icons.jsx';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await api.get('/admin/security-events');
        setStats(data.stats);
        setEvents(data.events);
      } catch {
        setError('Unable to load admin dashboard.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: 24, color: 'var(--navy-950)', marginBottom: 4 }}>Admin security dashboard</h1>
      <p style={{ color: 'var(--ink-600)', fontSize: 14, marginBottom: 22 }}>
        System-wide security posture and activity. Admin access only.
      </p>

      {loading && <p style={{ color: 'var(--ink-400)' }}>Loading…</p>}
      {error && <p className="field-error">{error}</p>}

      {!loading && !error && stats && (
        <>
          <div className="stat-grid" style={styles.grid}>
            <StatCard label="Active users" value={stats.activeUsers} icon={IconUser} accent="blue" />
            <StatCard label="Successful logins (7d)" value={stats.successfulLogins} icon={IconCheck} accent="green" />
            <StatCard label="Failed logins (7d)" value={stats.failedLogins} icon={IconAlert} accent="amber" />
            <StatCard label="Suspicious events (7d)" value={stats.suspiciousEvents} icon={IconShield} accent="red" />
            <StatCard label="Recent transfers (7d)" value={stats.recentTransfers} icon={IconGauge} accent="blue" />
            <StatCard label="System status" value="Operational" icon={IconCheck} accent="green" />
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: 15.5, marginBottom: 14 }}>Recent security events</h3>
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>User</th>
                  <th>Severity</th>
                  <th>IP address</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {events.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--ink-400)', padding: '20px 0' }}>
                      No security events recorded.
                    </td>
                  </tr>
                )}
                {events.map((e) => (
                  <tr key={e.id}>
                    <td>{e.message}</td>
                    <td style={{ color: 'var(--ink-600)' }}>{e.userName || 'Unknown'}</td>
                    <td>
                      <span className={`badge ${severityBadge(e.severity)}`}>{e.severity}</span>
                    </td>
                    <td className="mono" style={{ color: 'var(--ink-600)' }}>
                      {e.ipAddress || '—'}
                    </td>
                    <td style={{ color: 'var(--ink-600)' }}>{formatDate(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </DashboardLayout>
  );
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
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 16,
    marginBottom: 22,
  },
};

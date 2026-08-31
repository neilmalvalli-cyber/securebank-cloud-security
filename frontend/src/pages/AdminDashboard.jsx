import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatCard, { StatCardSkeleton } from '../components/StatCard.jsx';
import { api, friendlyMessage } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconUser, IconAlert, IconCheck, IconGauge, IconShield } from '../components/Icons.jsx';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get('/admin/security-events');
        if (cancelled) return;
        setStats(data.stats);
        setEvents(data.events);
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
        <h1 className="page-title">Admin security dashboard</h1>
        <p className="page-subtitle">System-wide security posture and activity. Admin access only.</p>
      </div>

      {error && <div className="card card-pad" style={{ color: 'var(--red-300)', fontSize: 13 }}>{error}</div>}

      {loading && !error && (
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 22 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!loading && !error && stats && (
        <>
          <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 22 }}>
            <StatCard label="Active users" value={stats.activeUsers} icon={IconUser} accent="blue" />
            <StatCard label="Successful logins (7d)" value={stats.successfulLogins} icon={IconCheck} accent="green" />
            <StatCard label="Failed logins (7d)" value={stats.failedLogins} icon={IconAlert} accent="amber" />
            <StatCard label="Suspicious events (7d)" value={stats.suspiciousEvents} icon={IconShield} accent="red" />
            <StatCard label="Recent transfers (7d)" value={stats.recentTransfers} icon={IconGauge} accent="blue" />
            <StatCard
              label="System status"
              value={stats.systemStatus === 'operational' ? 'Operational' : stats.systemStatus}
              icon={IconCheck}
              accent="green"
            />
          </div>

          <div className="card">
            <div style={styles.head}>
              <h3 className="section-title">Recent security events</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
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
                      <td colSpan={5} style={{ padding: 0 }}>
                        <div className="empty-state">
                          <div className="empty-icon">
                            <IconShield width={20} height={20} />
                          </div>
                          <p className="empty-title">No security events recorded</p>
                        </div>
                      </td>
                    </tr>
                  )}
                  {events.map((e) => (
                    <tr key={e.id}>
                      <td style={{ fontWeight: 500, color: 'var(--text-hi)' }}>{e.message}</td>
                      <td style={{ color: 'var(--text-mid)' }}>{e.userName || 'Unknown'}</td>
                      <td>
                        <span className={`badge ${severityBadge(e.severity)}`}>{e.severity}</span>
                      </td>
                      <td className="mono" style={{ color: 'var(--text-mid)' }}>
                        {e.ipAddress || '—'}
                      </td>
                      <td style={{ color: 'var(--text-mid)', whiteSpace: 'nowrap' }}>{formatDate(e.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

function severityBadge(s) {
  if (s === 'high') return 'badge-red';
  if (s === 'medium') return 'badge-amber';
  if (s === 'low') return 'badge-blue';
  return 'badge-gray';
}

const styles = {
  head: { padding: '16px 22px', borderBottom: '1px solid var(--border)' },
};

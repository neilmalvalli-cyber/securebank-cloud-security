import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatCard, { StatCardSkeleton } from '../components/StatCard.jsx';
import { api, friendlyMessage } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconLock, IconShield, IconGauge, IconCheck } from '../components/Icons.jsx';

export default function SecurityCenter() {
  const [overview, setOverview] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [overviewData, alertsData] = await Promise.all([api.get('/security'), api.get('/security/alerts')]);
        if (cancelled) return;
        setOverview(overviewData);
        setAlerts(alertsData.alerts);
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
        <h1 className="page-title">Security center</h1>
        <p className="page-subtitle">Your account's protection status, recent activity, and security events.</p>
      </div>

      {error && <div className="card card-pad" style={{ color: 'var(--red-300)', fontSize: 13 }}>{error}</div>}

      {loading && !error && (
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
          {[0, 1, 2, 3].map((i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!loading && !error && overview && (
        <>
          <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
            <StatCard
              label="Multi-factor auth"
              value={overview.mfaEnabled ? 'Enabled' : 'Not enabled'}
              icon={IconLock}
              accent={overview.mfaEnabled ? 'green' : 'amber'}
            />
            <StatCard
              label="Password age"
              value={Number.isFinite(overview.passwordAgeDays) ? `${overview.passwordAgeDays} days` : '—'}
              icon={IconGauge}
              accent="blue"
            />
            <StatCard label="Active sessions" value={overview.activeSessions ?? '—'} icon={IconShield} accent="blue" />
            <StatCard label="Protection status" value={overview.accountProtectionStatus} icon={IconCheck} accent="green" />
          </div>

          <div className="two-col" style={styles.grid}>
            <div className="card">
              <div style={styles.head}>
                <h3 className="section-title">Recent security events</h3>
              </div>
              <div style={{ padding: '6px 22px 18px' }}>
                {alerts.length === 0 && (
                  <div className="empty-state" style={{ padding: '28px 0' }}>
                    <div className="empty-icon">
                      <IconShield width={20} height={20} />
                    </div>
                    <p className="empty-title">No security events recorded</p>
                  </div>
                )}
                {alerts.map((a, i) => (
                  <div
                    key={a.id}
                    style={{ ...styles.event, borderBottom: i === alerts.length - 1 ? 'none' : '1px solid var(--border)' }}
                  >
                    <span style={{ ...styles.dot, background: severityColor(a.severity) }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 500 }}>{a.message}</p>
                      <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 }}>
                        {a.eventType} · {formatDate(a.createdAt)}
                        {a.ipAddress ? ` · ${a.ipAddress}` : ''}
                      </p>
                    </div>
                    <span className={`badge ${severityBadge(a.severity)}`}>{a.severity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card card-pad">
              <h3 className="section-title" style={{ marginBottom: 10 }}>
                Last sign-in
              </h3>
              <p className="mono" style={{ fontSize: 14, color: 'var(--text-mid)' }}>
                {formatDate(overview.lastLoginAt)}
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 14, lineHeight: 1.6 }}>
                Failed sign-ins lock the account for 15 minutes after 5 attempts. All authentication activity is
                recorded in the audit log.
              </p>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

function severityColor(s) {
  if (s === 'high') return 'var(--red-500)';
  if (s === 'medium') return 'var(--amber-500)';
  if (s === 'low') return 'var(--blue-500)';
  return 'var(--text-dim)';
}
function severityBadge(s) {
  if (s === 'high') return 'badge-red';
  if (s === 'medium') return 'badge-amber';
  if (s === 'low') return 'badge-blue';
  return 'badge-gray';
}

const styles = {
  grid: { display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 20, alignItems: 'start' },
  head: { padding: '16px 22px', borderBottom: '1px solid var(--border)' },
  event: { display: 'flex', alignItems: 'flex-start', gap: 12, padding: '13px 0' },
  dot: { width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0 },
};

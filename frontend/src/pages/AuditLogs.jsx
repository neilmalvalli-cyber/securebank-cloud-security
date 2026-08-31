import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api, friendlyMessage } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconClipboard } from '../components/Icons.jsx';

const TABS = [
  { key: 'all', label: 'All events' },
  { key: 'SUCCESS', label: 'Success' },
  { key: 'FAILURE', label: 'Failure' },
];

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get('/admin/audit-logs?limit=200');
        if (!cancelled) setLogs(data.logs);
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

  const filtered = filter === 'all' ? logs : logs.filter((l) => l.status === filter);

  return (
    <DashboardLayout>
      <div className="page-head">
        <h1 className="page-title">Audit logs</h1>
        <p className="page-subtitle">Full record of security-sensitive actions across the system.</p>
      </div>

      <div className="card">
        <div style={styles.toolbar}>
          <div style={styles.segmented}>
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setFilter(t.key)}
                style={{ ...styles.segment, ...(filter === t.key ? styles.segmentActive : {}) }}
              >
                {t.label}
              </button>
            ))}
          </div>
          {!loading && !error && (
            <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>{filtered.length} entries</span>
          )}
        </div>

        {error && <div style={{ padding: '16px 18px', color: 'var(--red-300)', fontSize: 13 }}>{error}</div>}

        {loading && (
          <div style={{ padding: '10px 18px 18px' }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton skeleton-line" style={{ height: 20, margin: '14px 0' }} />
            ))}
          </div>
        )}

        {!loading && !error && (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Event</th>
                  <th>IP address</th>
                  <th>Status</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon">
                          <IconClipboard width={20} height={20} />
                        </div>
                        <p className="empty-title">No audit log entries found</p>
                      </div>
                    </td>
                  </tr>
                )}
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td style={{ color: 'var(--text-mid)', whiteSpace: 'nowrap' }}>{formatDate(log.createdAt)}</td>
                    <td>{log.userName || 'System / Unknown'}</td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      {log.event}
                    </td>
                    <td className="mono" style={{ color: 'var(--text-mid)' }}>
                      {log.ipAddress || '—'}
                    </td>
                    <td>
                      <span className={`badge ${log.status === 'SUCCESS' ? 'badge-green' : 'badge-red'}`}>
                        {log.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-mid)', maxWidth: 320 }}>{log.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

const styles = {
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: '14px 18px',
    borderBottom: '1px solid var(--border)',
    flexWrap: 'wrap',
  },
  segmented: {
    display: 'flex',
    gap: 4,
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    borderRadius: 9,
    padding: 3,
    flexWrap: 'wrap',
  },
  segment: {
    padding: '6px 12px',
    fontSize: 12.5,
    fontWeight: 600,
    border: 'none',
    borderRadius: 6,
    background: 'transparent',
    color: 'var(--text-mid)',
    cursor: 'pointer',
  },
  segmentActive: { background: 'var(--blue-600)', color: '#fff' },
};

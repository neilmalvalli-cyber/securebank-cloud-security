import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api } from '../services/api.js';
import { formatDate } from '../utils/format.js';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    async function load() {
      try {
        const data = await api.get('/admin/audit-logs?limit=200');
        setLogs(data.logs);
      } catch {
        setError('Unable to load audit logs.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = filter === 'all' ? logs : logs.filter((l) => l.status === filter);

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: 24, color: 'var(--navy-950)', marginBottom: 4 }}>Audit logs</h1>
      <p style={{ color: 'var(--ink-600)', fontSize: 14, marginBottom: 22 }}>
        Full record of security-sensitive actions across the system.
      </p>

      <div className="card card-pad">
        <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
          {['all', 'SUCCESS', 'FAILURE'].map((option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className="btn"
              style={{
                padding: '7px 14px',
                fontSize: 12.5,
                border: '1px solid var(--line)',
                background: filter === option ? 'var(--navy-900)' : '#fff',
                color: filter === option ? '#fff' : 'var(--ink-600)',
                borderColor: filter === option ? 'var(--navy-900)' : 'var(--line)',
              }}
            >
              {option === 'all' ? 'All events' : option === 'SUCCESS' ? 'Success' : 'Failure'}
            </button>
          ))}
        </div>

        {loading && <p style={{ color: 'var(--ink-400)' }}>Loading audit logs…</p>}
        {error && <p className="field-error">{error}</p>}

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
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-400)', padding: '20px 0' }}>
                      No audit log entries found.
                    </td>
                  </tr>
                )}
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td style={{ color: 'var(--ink-600)', whiteSpace: 'nowrap' }}>{formatDate(log.createdAt)}</td>
                    <td>{log.userName || 'System / Unknown'}</td>
                    <td className="mono" style={{ fontSize: 12.5 }}>
                      {log.event}
                    </td>
                    <td className="mono" style={{ color: 'var(--ink-600)' }}>
                      {log.ipAddress || '—'}
                    </td>
                    <td>
                      <span className={`badge ${log.status === 'SUCCESS' ? 'badge-green' : 'badge-red'}`}>{log.status}</span>
                    </td>
                    <td style={{ color: 'var(--ink-600)', maxWidth: 320 }}>{log.description}</td>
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

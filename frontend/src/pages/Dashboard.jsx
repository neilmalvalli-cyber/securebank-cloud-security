import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { api } from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/format.js';
import { IconGauge, IconShield, IconArrowUp, IconArrowDown, IconAlert } from '../components/Icons.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [security, setSecurity] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [accountData, txData, securityData, alertsData] = await Promise.all([
          api.get('/account'),
          api.get('/transactions?pageSize=5&page=1'),
          api.get('/security'),
          api.get('/security/alerts'),
        ]);
        if (cancelled) return;
        setAccount(accountData);
        setTransactions(txData.transactions);
        setSecurity(securityData);
        setAlerts(alertsData.alerts.slice(0, 1));
      } catch (err) {
        if (!cancelled) setError('Unable to load dashboard data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardLayout>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, color: 'var(--navy-950)' }}>Welcome back, {user?.fullName?.split(' ')[0]}</h1>
        <p style={{ color: 'var(--ink-600)', fontSize: 14, marginTop: 4 }}>Here's what's happening with your account.</p>
      </div>

      {loading && <p style={{ color: 'var(--ink-400)' }}>Loading account overview…</p>}
      {error && <p className="field-error">{error}</p>}

      {!loading && !error && account && (
        <>
          <div className="stat-grid" style={styles.statGrid}>
            <StatCard label="Available balance" value={formatCurrency(account.availableBalance)} icon={IconArrowUp} accent="green" />
            <StatCard label="Account balance" value={formatCurrency(account.balance)} icon={IconGauge} accent="blue" />
            <StatCard
              label="Account number"
              value={account.accountNumberMasked}
              sub={account.accountType}
              icon={IconShield}
              accent="blue"
            />
            <StatCard
              label="Security status"
              value={security?.accountProtectionStatus || '—'}
              sub={security?.mfaEnabled ? 'MFA enabled' : 'MFA not enabled'}
              icon={IconShield}
              accent={security?.mfaEnabled ? 'green' : 'amber'}
            />
          </div>

          <div className="two-col" style={styles.twoCol}>
            <div className="card card-pad">
              <div style={styles.sectionHeader}>
                <h3 style={{ fontSize: 15.5 }}>Recent transactions</h3>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>{t.description}</td>
                      <td style={{ color: 'var(--ink-600)' }}>{formatDate(t.createdAt)}</td>
                      <td
                        className="mono"
                        style={{
                          textAlign: 'right',
                          fontWeight: 600,
                          color: t.type === 'credit' ? 'var(--green-600)' : 'var(--ink-900)',
                        }}
                      >
                        {t.type === 'credit' ? '+' : '-'}
                        {formatCurrency(t.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card card-pad">
              <div style={styles.sectionHeader}>
                <h3 style={{ fontSize: 15.5 }}>Recent security alert</h3>
              </div>
              {alerts.length === 0 ? (
                <p style={{ fontSize: 13.5, color: 'var(--ink-400)' }}>No recent alerts. Your account looks secure.</p>
              ) : (
                alerts.map((a) => (
                  <div key={a.id} style={styles.alertItem}>
                    <IconAlert width={18} height={18} stroke="var(--amber-600)" />
                    <div>
                      <p style={{ fontSize: 13.5, fontWeight: 600 }}>{a.message}</p>
                      <p style={{ fontSize: 12, color: 'var(--ink-400)', marginTop: 2 }}>{formatDate(a.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

const styles = {
  statGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
    marginBottom: 24,
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1.6fr 1fr',
    gap: 20,
  },
  sectionHeader: {
    marginBottom: 14,
  },
  alertItem: {
    display: 'flex',
    gap: 10,
    padding: '10px 0',
  },
};

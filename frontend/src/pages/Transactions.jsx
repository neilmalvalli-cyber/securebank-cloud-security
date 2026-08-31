import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api, friendlyMessage } from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/format.js';
import { IconSearch, IconInbox, IconArrowUp, IconArrowDown } from '../components/Icons.jsx';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'credit', label: 'Money in' },
  { key: 'debit', label: 'Money out' },
  { key: 'pending', label: 'Pending' },
];

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (page = 1, searchTerm = '', filterKey = 'all') => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '10' });
      if (searchTerm) params.set('search', searchTerm);
      // The API supports type=credit|debit. "Pending" has no server param,
      // so it is filtered client-side from the returned rows.
      if (filterKey === 'credit' || filterKey === 'debit') params.set('type', filterKey);
      const data = await api.get(`/transactions?${params.toString()}`);
      let rows = data.transactions;
      if (filterKey === 'pending') rows = rows.filter((t) => t.status === 'pending');
      setTransactions(rows);
      setPagination(data.pagination);
    } catch (err) {
      setError(friendlyMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(1, '', 'all');
    // Summary tiles from real data: aggregate a wide slice of history.
    api
      .get('/transactions?page=1&pageSize=50')
      .then((data) => {
        const moneyIn = data.transactions.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
        const moneyOut = data.transactions.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
        const pending = data.transactions.filter((t) => t.status === 'pending').length;
        setSummary({ moneyIn, moneyOut, pending, total: data.pagination.total });
      })
      .catch(() => setSummary(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    load(1, search, filter);
  }
  function handleFilter(key) {
    setFilter(key);
    load(1, search, key);
  }

  return (
    <DashboardLayout>
      <div className="page-head">
        <h1 className="page-title">Transactions</h1>
        <p className="page-subtitle">Search and review your account activity.</p>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        <SummaryTile label="Money in" value={summary ? formatCurrency(summary.moneyIn) : '—'} accent="green" loading={!summary} />
        <SummaryTile label="Money out" value={summary ? formatCurrency(summary.moneyOut) : '—'} accent="mid" loading={!summary} />
        <SummaryTile label="Pending review" value={summary ? String(summary.pending) : '—'} accent="amber" loading={!summary} />
      </div>

      <div className="card">
        <div style={styles.toolbar}>
          <form onSubmit={handleSearchSubmit} style={styles.searchForm}>
            <IconSearch width={15} height={15} stroke="var(--text-low)" />
            <input
              type="text"
              placeholder="Search description or recipient…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
              aria-label="Search transactions"
            />
          </form>
          <div style={styles.segmented}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => handleFilter(f.key)}
                style={{ ...styles.segment, ...(filter === f.key ? styles.segmentActive : {}) }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {error && <div style={styles.errorRow}>{error}</div>}

        {loading && (
          <div style={{ padding: '10px 18px 18px' }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton skeleton-line" style={{ height: 20, margin: '14px 0' }} />
            ))}
          </div>
        )}

        {!loading && !error && (
          <>
            {transactions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <IconInbox width={20} height={20} />
                </div>
                <p className="empty-title">No transactions found</p>
                <p className="empty-body">
                  {search ? `Nothing matches “${search}”.` : 'Try a different filter.'}
                </p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: 44 }} />
                      <th>Description</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <span
                            style={{
                              ...styles.rowAvatar,
                              background: t.type === 'credit' ? 'rgba(34,197,94,0.13)' : 'rgba(255,255,255,0.05)',
                            }}
                          >
                            {t.type === 'credit' ? (
                              <IconArrowDown width={13} height={13} stroke="var(--green-300)" />
                            ) : (
                              <IconArrowUp width={13} height={13} stroke="var(--text-mid)" />
                            )}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500, color: 'var(--text-hi)' }}>{t.description}</div>
                          {t.counterpartyName && (
                            <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 }}>
                              {t.counterpartyName}
                            </div>
                          )}
                        </td>
                        <td style={{ color: 'var(--text-mid)', whiteSpace: 'nowrap' }}>{formatDate(t.createdAt)}</td>
                        <td>
                          <span className={`badge ${statusBadge(t.status)}`}>{t.status}</span>
                        </td>
                        <td
                          className="mono"
                          style={{
                            textAlign: 'right',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            color: t.type === 'credit' ? 'var(--green-300)' : 'var(--text-hi)',
                          }}
                        >
                          {t.type === 'credit' ? '+' : '−'}
                          {formatCurrency(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div style={styles.pager}>
              <span style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-ghost"
                  disabled={pagination.page <= 1}
                  onClick={() => load(pagination.page - 1, search, filter)}
                >
                  Previous
                </button>
                <button
                  className="btn btn-ghost"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => load(pagination.page + 1, search, filter)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function SummaryTile({ label, value, accent, loading }) {
  const color =
    accent === 'green' ? 'var(--green-300)' : accent === 'amber' ? 'var(--amber-300)' : 'var(--text-hi)';
  return (
    <div className="card" style={{ padding: '16px 18px' }}>
      <p style={{ fontSize: 11.5, color: 'var(--text-dim)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        {label}
      </p>
      {loading ? (
        <div className="skeleton" style={{ height: 22, width: '60%', marginTop: 12 }} />
      ) : (
        <p className="mono" style={{ fontSize: 21, fontWeight: 600, color, marginTop: 10, letterSpacing: '-0.02em' }}>
          {value}
        </p>
      )}
    </div>
  );
}

function statusBadge(status) {
  if (status === 'completed') return 'badge-green';
  if (status === 'pending') return 'badge-amber';
  if (status === 'failed') return 'badge-red';
  return 'badge-gray';
}

const styles = {
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: '16px 18px',
    borderBottom: '1px solid var(--border)',
    flexWrap: 'wrap',
  },
  searchForm: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    borderBottom: '1px solid rgba(255,255,255,0.14)',
    padding: '7px 4px',
    flex: '1 1 200px',
    minWidth: 150,
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: 13.5,
    flex: 1,
    minWidth: 0,
    background: 'transparent',
    color: 'var(--text-hi)',
    height: 'auto',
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
    transition: 'background 0.16s ease, color 0.16s ease',
  },
  segmentActive: {
    background: 'var(--blue-600)',
    color: '#fff',
  },
  rowAvatar: {
    width: 28,
    height: 28,
    borderRadius: 7,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pager: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 18px',
    borderTop: '1px solid var(--border)',
    flexWrap: 'wrap',
    gap: 10,
  },
  errorRow: {
    color: 'var(--red-300)',
    fontSize: 13,
    fontWeight: 500,
    padding: '16px 18px',
  },
};

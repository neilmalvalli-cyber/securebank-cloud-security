import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api } from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/format.js';
import { IconSearch } from '../components/Icons.jsx';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (page = 1, searchTerm = search, typeFilter = type) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '10' });
      if (searchTerm) params.set('search', searchTerm);
      if (typeFilter !== 'all') params.set('type', typeFilter);
      const data = await api.get(`/transactions?${params.toString()}`);
      setTransactions(data.transactions);
      setPagination(data.pagination);
    } catch {
      setError('Unable to load transactions.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load(1, search, type);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    load(1, search, type);
  }

  function handleTypeChange(value) {
    setType(value);
    load(1, search, value);
  }

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: 24, color: 'var(--navy-950)', marginBottom: 4 }}>Transactions</h1>
      <p style={{ color: 'var(--ink-600)', fontSize: 14, marginBottom: 22 }}>Search and review your account activity.</p>

      <div className="card card-pad">
        <div style={styles.toolbar}>
          <form onSubmit={handleSearchSubmit} style={styles.searchForm}>
            <IconSearch width={16} height={16} stroke="var(--ink-400)" />
            <input
              type="text"
              placeholder="Search description or recipient…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </form>
          <div style={styles.filterGroup}>
            {['all', 'credit', 'debit'].map((option) => (
              <button
                key={option}
                onClick={() => handleTypeChange(option)}
                className="btn"
                style={{
                  ...styles.filterBtn,
                  ...(type === option ? styles.filterBtnActive : {}),
                }}
              >
                {option === 'all' ? 'All' : option === 'credit' ? 'Credits' : 'Debits'}
              </button>
            ))}
          </div>
        </div>

        {loading && <p style={{ color: 'var(--ink-400)', padding: '20px 0' }}>Loading transactions…</p>}
        {error && <p className="field-error">{error}</p>}

        {!loading && !error && (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-400)', padding: '30px 0' }}>
                        No transactions found.
                      </td>
                    </tr>
                  )}
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="mono" style={{ color: 'var(--ink-400)', fontSize: 12.5 }}>
                        {t.id.slice(0, 8)}
                      </td>
                      <td style={{ color: 'var(--ink-600)' }}>{formatDate(t.createdAt)}</td>
                      <td>{t.description}</td>
                      <td>
                        <span className={`badge ${t.type === 'credit' ? 'badge-green' : 'badge-gray'}`}>
                          {t.type === 'credit' ? 'Credit' : 'Debit'}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>
                          {t.status}
                        </span>
                      </td>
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

            <div style={styles.pager}>
              <span style={{ fontSize: 13, color: 'var(--ink-400)' }}>
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-ghost"
                  disabled={pagination.page <= 1}
                  onClick={() => load(pagination.page - 1, search, type)}
                >
                  Previous
                </button>
                <button
                  className="btn btn-ghost"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => load(pagination.page + 1, search, type)}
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

const styles = {
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 18,
    flexWrap: 'wrap',
  },
  searchForm: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    border: '1px solid var(--line)',
    borderRadius: 9,
    padding: '9px 12px',
    minWidth: 260,
    flex: 1,
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: 14,
    flex: 1,
    background: 'transparent',
  },
  filterGroup: {
    display: 'flex',
    gap: 6,
  },
  filterBtn: {
    padding: '8px 14px',
    fontSize: 13,
    border: '1px solid var(--line)',
    background: '#fff',
    color: 'var(--ink-600)',
  },
  filterBtnActive: {
    background: 'var(--navy-900)',
    color: '#fff',
    borderColor: 'var(--navy-900)',
  },
  pager: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    flexWrap: 'wrap',
    gap: 10,
  },
};

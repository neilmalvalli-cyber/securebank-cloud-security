import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { api, friendlyMessage } from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/format.js';
import {
  IconSend,
  IconList,
  IconLock,
  IconUser,
  IconChevronRight,
  IconInbox,
  IconArrowUp,
  IconArrowDown,
  IconShield,
} from '../components/Icons.jsx';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Count up to a number once, on first mount. Respects reduced motion. */
function useCountUp(target, run) {
  const [value, setValue] = useState(run ? 0 : target);
  const started = useRef(false);
  useEffect(() => {
    if (!run || started.current || target == null) return;
    started.current = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setValue(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setValue(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return value;
}

/**
 * Bucket recent transactions into monthly inflow/outflow — derived, not faked.
 * `t.amount` from the API is already in rupees.
 */
function buildCashflow(transactions, months = 6) {
  const now = new Date();
  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: MONTH_LABELS[d.getMonth()], in: 0, out: 0 });
  }
  const index = new Map(buckets.map((b) => [b.key, b]));
  for (const t of transactions) {
    const d = new Date(String(t.createdAt).replace(' ', 'T') + (/(Z|[+-]\d\d:?\d\d)$/.test(t.createdAt) ? '' : 'Z'));
    if (Number.isNaN(d.getTime())) continue;
    const b = index.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (!b) continue;
    if (t.type === 'credit') b.in += t.amount;
    else b.out += t.amount;
  }
  return buckets;
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.fullName?.split(/\s+/)[0];

  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [history, setHistory] = useState([]);
  const [alert, setAlert] = useState(null);
  const [security, setSecurity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [maskBalance, setMaskBalance] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [accountData, txData, histData, securityData, alertsData] = await Promise.all([
          api.get('/account'),
          api.get('/transactions?page=1&pageSize=5'),
          api.get('/transactions?page=1&pageSize=50'),
          api.get('/security'),
          api.get('/security/alerts'),
        ]);
        if (cancelled) return;
        setAccount(accountData);
        setTransactions(txData.transactions);
        setHistory(histData.transactions);
        setSecurity(securityData);
        setAlert(alertsData.alerts[0] || null);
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

  const total = account?.balance ?? null;
  const animatedTotal = useCountUp(total, !loading && !error && total != null);

  // 30-day net movement — real data derived from the transaction list.
  const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
  const net30 = history.reduce((sum, t) => {
    const d = new Date(String(t.createdAt).replace(' ', 'T') + (/(Z|[+-]\d\d:?\d\d)$/.test(t.createdAt) ? '' : 'Z'));
    if (d.getTime() < cutoff) return sum;
    return sum + (t.type === 'credit' ? t.amount : -t.amount);
  }, 0);

  const cashflow = buildCashflow(history);
  const maxFlow = Math.max(1, ...cashflow.flatMap((b) => [b.in, b.out]));

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <DashboardLayout>
      <div className="page-head">
        <h1 className="page-title">Welcome back, {firstName}</h1>
        <p className="page-subtitle">Here's your account overview.</p>
      </div>

      {error && (
        <div className="card card-pad" style={styles.errorCard}>
          <div style={{ fontWeight: 600, color: 'var(--text-hi)' }}>Something went wrong</div>
          <p style={{ fontSize: 13, color: 'var(--text-mid)', marginTop: 6 }}>{error}</p>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      )}

      {loading && !error && <DashboardSkeleton />}

      {!loading && !error && account && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Balance hero */}
          <div style={styles.hero}>
            <div style={styles.heroGrain} aria-hidden="true" />
            <div style={styles.heroInner}>
              <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                <p style={styles.heroGreeting}>
                  Good day, {firstName} <span style={{ color: 'var(--text-dim)' }}>· {today}</span>
                </p>
                <div style={styles.heroLabelRow}>
                  <span style={styles.heroLabel}>TOTAL BALANCE · 1 ACCOUNT</span>
                  <button style={styles.heroToggle} onClick={() => setMaskBalance((m) => !m)}>
                    {maskBalance ? 'Show' : 'Hide'}
                  </button>
                </div>
                <div className="mono" style={styles.heroBalance}>
                  {maskBalance ? '••••••••' : formatCurrency(animatedTotal)}
                </div>
                <div style={styles.heroSubRow}>
                  <span className={`badge ${net30 >= 0 ? 'badge-green' : 'badge-red'}`}>
                    {net30 >= 0 ? '+' : '−'}
                    {formatCurrency(Math.abs(net30))} · 30 days
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                    {maskBalance ? 'Available hidden' : `${formatCurrency(account.availableBalance)} available`}
                  </span>
                </div>
                <div style={styles.heroActions}>
                  <Link to="/transfer" className="btn btn-primary">
                    <IconSend width={15} height={15} /> Transfer money
                  </Link>
                  <Link to="/transactions" className="btn btn-ghost">
                    View transactions
                  </Link>
                </div>
              </div>

              <div style={styles.cardFace} aria-hidden="true">
                <div style={styles.cardFaceGrain} />
                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span style={styles.cardBrand}>
                      Secure<span style={{ color: 'var(--blue-400)' }}>Bank</span>
                    </span>
                    <span style={styles.cardType}>{(account.accountType || 'ACCOUNT').toUpperCase()}</span>
                  </div>
                  <div style={styles.cardChip} />
                  <div className="mono" style={styles.cardPan}>
                    {account.accountNumberMasked}
                  </div>
                  <div style={styles.cardMetaRow}>
                    <div>
                      <div style={styles.cardMetaLabel}>CARDHOLDER</div>
                      <div className="mono" style={styles.cardMetaValue}>
                        {(user?.fullName || '').toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <div style={styles.cardMetaLabel}>CURRENCY</div>
                      <div className="mono" style={styles.cardMetaValue}>
                        {account.currency}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cash flow + quick actions */}
          <div className="two-col" style={styles.flowGrid}>
            <div className="card card-pad">
              <div style={styles.sectionRow}>
                <div>
                  <h3 className="section-title">Cash flow</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 3 }}>
                    Last 6 months · from your transaction history
                  </p>
                </div>
              </div>
              <div style={styles.legend}>
                <span style={styles.legendItem}>
                  <span style={{ ...styles.legendDot, background: 'var(--blue-600)' }} /> Inflow
                </span>
                <span style={styles.legendItem}>
                  <span style={{ ...styles.legendDot, background: 'var(--chart-out)' }} /> Outflow
                </span>
              </div>
              <div style={styles.chart}>
                {cashflow.map((b, i) => (
                  <div key={b.key} style={styles.chartCol}>
                    <div style={styles.chartBars}>
                      <span
                        style={{
                          ...styles.bar,
                          height: `${(b.in / maxFlow) * 100}%`,
                          background: i === cashflow.length - 1 ? 'var(--blue-500)' : 'var(--blue-600)',
                        }}
                        title={`Inflow ${formatCurrency(b.in)}`}
                      />
                      <span
                        style={{ ...styles.bar, height: `${(b.out / maxFlow) * 100}%`, background: 'var(--chart-out)' }}
                        title={`Outflow ${formatCurrency(b.out)}`}
                      />
                    </div>
                    <span style={styles.chartLabel}>{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card card-pad">
              <h3 className="section-title" style={{ marginBottom: 6 }}>
                Quick actions
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 8 }}>
                <QuickAction icon={IconSend} title="Transfer money" desc="Send to another account" onClick={() => navigate('/transfer')} />
                <QuickAction icon={IconList} title="Transactions" desc="Search and review activity" onClick={() => navigate('/transactions')} />
                <QuickAction icon={IconLock} title="Security center" desc="Protection status & events" onClick={() => navigate('/security')} />
                <QuickAction icon={IconUser} title="Profile" desc="Personal & account details" onClick={() => navigate('/profile')} />
              </div>
            </div>
          </div>

          {/* Recent transactions + security */}
          <div className="two-col" style={styles.flowGrid}>
            <div className="card">
              <div style={styles.cardHead}>
                <h3 className="section-title">Recent transactions</h3>
                <Link to="/transactions" style={styles.viewAll}>
                  View all <IconChevronRight width={13} height={13} />
                </Link>
              </div>
              {transactions.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <IconInbox width={20} height={20} />
                  </div>
                  <p className="empty-title">No transactions yet</p>
                  <p className="empty-body">Your account activity will appear here.</p>
                </div>
              ) : (
                <div style={{ padding: '4px 8px 8px' }}>
                  {transactions.map((t) => (
                    <div key={t.id} style={styles.txRow}>
                      <div style={{ ...styles.txAvatar, background: t.type === 'credit' ? 'rgba(34,197,94,0.13)' : 'rgba(255,255,255,0.05)' }}>
                        {t.type === 'credit' ? (
                          <IconArrowDown width={14} height={14} stroke="var(--green-300)" />
                        ) : (
                          <IconArrowUp width={14} height={14} stroke="var(--text-mid)" />
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={styles.txTitle}>{t.description}</p>
                        <p style={styles.txMeta}>{formatDate(t.createdAt)}</p>
                      </div>
                      <span
                        className="mono"
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          color: t.type === 'credit' ? 'var(--green-300)' : 'var(--text-hi)',
                        }}
                      >
                        {t.type === 'credit' ? '+' : '−'}
                        {formatCurrency(t.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card card-pad">
              <div style={styles.sectionRow}>
                <h3 className="section-title">Security</h3>
                <Link to="/security/alerts" style={styles.viewAll}>
                  All alerts <IconChevronRight width={13} height={13} />
                </Link>
              </div>
              {alert ? (
                <div style={styles.alertItem}>
                  <div style={styles.alertIcon}>
                    <IconShield width={15} height={15} stroke="var(--amber-300)" />
                  </div>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>{alert.message}</p>
                    <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 3 }}>{formatDate(alert.createdAt)}</p>
                  </div>
                </div>
              ) : (
                <div style={styles.alertItem}>
                  <div style={{ ...styles.alertIcon, background: 'rgba(34,197,94,0.13)' }}>
                    <IconShield width={15} height={15} stroke="var(--green-300)" />
                  </div>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600 }}>No recent alerts</p>
                    <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 3 }}>Your account looks secure.</p>
                  </div>
                </div>
              )}
              <div style={styles.mfaRow}>
                <span style={{ fontSize: 12, color: 'var(--text-mid)' }}>Multi-factor authentication</span>
                <span className={`badge ${security?.mfaEnabled ? 'badge-green' : 'badge-amber'}`}>
                  {security?.mfaEnabled ? 'Enabled' : 'Not enabled'}
                </span>
              </div>
              <div style={{ ...styles.mfaRow, borderTop: 'none', paddingTop: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-mid)' }}>Protection status</span>
                <span className="badge badge-blue">{security?.accountProtectionStatus || '—'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function QuickAction({ icon: Icon, title, desc, onClick }) {
  return (
    <button style={styles.qa} onClick={onClick}>
      <span style={styles.qaIcon}>
        <Icon width={16} height={16} stroke="var(--blue-400)" />
      </span>
      <span style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
        <span style={styles.qaTitle}>{title}</span>
        <span style={styles.qaDesc}>{desc}</span>
      </span>
      <IconChevronRight width={15} height={15} stroke="var(--text-dim)" />
    </button>
  );
}

function DashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="skeleton" style={{ height: 210, borderRadius: 14 }} />
      <div className="two-col" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', gap: 20 }}>
        <div className="skeleton" style={{ height: 260, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 260, borderRadius: 12 }} />
      </div>
    </div>
  );
}

const styles = {
  errorCard: { maxWidth: 460 },
  hero: {
    position: 'relative',
    overflow: 'hidden',
    background: 'var(--bg-hero)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: '30px 32px',
  },
  heroGrain: {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'repeating-linear-gradient(135deg, rgba(255,255,255,0.015) 0 1px, transparent 1px 5px), radial-gradient(500px 260px at 88% 0%, rgba(21,101,255,0.16), transparent 65%)',
    pointerEvents: 'none',
  },
  heroInner: {
    position: 'relative',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 36,
    alignItems: 'center',
  },
  heroGreeting: { fontSize: 13, color: 'var(--text-mid)', fontWeight: 500 },
  heroLabelRow: { display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 },
  heroLabel: { fontSize: 10.5, letterSpacing: '0.12em', color: 'var(--text-dim)', fontWeight: 600 },
  heroToggle: {
    background: 'none',
    border: 'none',
    color: 'var(--blue-400)',
    fontSize: 11.5,
    fontWeight: 600,
    cursor: 'pointer',
    padding: 0,
  },
  heroBalance: {
    fontSize: 'clamp(34px, 5vw, 46px)',
    fontWeight: 600,
    letterSpacing: '-0.04em',
    color: 'var(--text-hi)',
    marginTop: 8,
  },
  heroSubRow: { display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' },
  heroActions: { display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap' },
  cardFace: {
    position: 'relative',
    overflow: 'hidden',
    flex: '0 0 300px',
    maxWidth: 300,
    height: 189,
    borderRadius: 13,
    padding: 20,
    background: 'linear-gradient(152deg, #1A3A6B, #102949 46%, #0A1B31)',
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow: '0 24px 50px -20px rgba(0,0,0,0.7)',
  },
  cardFaceGrain: {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0 1px, transparent 1px 6px), radial-gradient(260px 160px at 100% 100%, rgba(66,165,255,0.2), transparent 70%)',
  },
  cardBrand: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'rgba(255,255,255,0.92)' },
  cardType: { fontSize: 9.5, fontWeight: 600, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.6)' },
  cardChip: {
    width: 34,
    height: 25,
    borderRadius: 5,
    marginTop: 20,
    background: 'linear-gradient(150deg, #E4C889, #B99356 55%, #DEC085)',
  },
  cardPan: {
    fontSize: 15.5,
    letterSpacing: '0.1em',
    color: 'rgba(255,255,255,0.95)',
    marginTop: 18,
    whiteSpace: 'nowrap',
  },
  cardMetaRow: { display: 'flex', justifyContent: 'space-between', marginTop: 16, gap: 16 },
  cardMetaLabel: { fontSize: 8, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.5)' },
  cardMetaValue: { fontSize: 11, color: 'rgba(255,255,255,0.9)', marginTop: 3 },
  flowGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)',
    gap: 20,
    alignItems: 'start',
  },
  sectionRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  legend: { display: 'flex', gap: 18, margin: '14px 0 10px' },
  legendItem: { display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: 'var(--text-mid)' },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  chart: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, minmax(0,1fr))',
    gap: 14,
    height: 150,
    alignItems: 'end',
    marginTop: 6,
  },
  chartCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, minWidth: 0, height: '100%' },
  chartBars: { display: 'flex', gap: 4, alignItems: 'flex-end', height: '100%', width: '100%', justifyContent: 'center' },
  bar: {
    width: 12,
    minHeight: 3,
    borderRadius: '3px 3px 0 0',
    transformOrigin: 'bottom',
    animation: 'growUp 0.5s cubic-bezier(.2,.8,.2,1) both',
  },
  chartLabel: { fontSize: 10.5, color: 'var(--text-dim)' },
  qa: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '11px 10px',
    borderRadius: 8,
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    transition: 'background 0.16s ease',
  },
  qaIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    background: 'rgba(21,101,255,0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  qaTitle: { display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-hi)' },
  qaDesc: { display: 'block', fontSize: 11.5, color: 'var(--text-dim)', marginTop: 1 },
  cardHead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 18px',
    borderBottom: '1px solid var(--border)',
  },
  viewAll: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 3,
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--blue-400)',
  },
  txRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px' },
  txAvatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  txTitle: {
    fontSize: 13,
    fontWeight: 500,
    color: 'var(--text-hi)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  txMeta: { fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 },
  alertItem: { display: 'flex', gap: 12, padding: '10px 0 14px', alignItems: 'flex-start' },
  alertIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    background: 'rgba(245,165,36,0.13)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  mfaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTop: '1px solid var(--border)',
    paddingTop: 14,
    marginTop: 4,
  },
};

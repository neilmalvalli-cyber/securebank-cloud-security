import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api, ApiError, friendlyMessage } from '../services/api.js';
import { formatCurrency } from '../utils/format.js';
import { IconCheck, IconSend, IconShield } from '../components/Icons.jsx';

const STEPS = ['details', 'review', 'result'];
const PRESETS = [500, 1000, 2500, 5000];

export default function Transfer() {
  const navigate = useNavigate();
  const [step, setStep] = useState('details');
  const [form, setForm] = useState({ recipientName: '', recipientAccountNumber: '', amount: '', description: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [account, setAccount] = useState(null);

  useEffect(() => {
    api.get('/account').then(setAccount).catch(() => setAccount(null));
  }, []);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validateDetails() {
    const errs = {};
    if (!form.recipientName.trim() || form.recipientName.trim().length < 2) {
      errs.recipientName = 'Enter the recipient name.';
    }
    if (!/^\d{9,18}$/.test(form.recipientAccountNumber.trim())) {
      errs.recipientAccountNumber = 'Enter a valid account number (9–18 digits).';
    }
    const amountNum = Number(form.amount);
    if (!form.amount || Number.isNaN(amountNum) || amountNum <= 0) {
      errs.amount = 'Enter a valid amount greater than zero.';
    } else if (account && amountNum > account.availableBalance) {
      errs.amount = 'Amount exceeds your available balance.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleContinue(e) {
    e.preventDefault();
    if (validateDetails()) setStep('review');
  }

  async function handleConfirm() {
    setSubmitting(true);
    setResult(null);
    try {
      const data = await api.post('/transactions/transfer', {
        recipientName: form.recipientName.trim(),
        recipientAccountNumber: form.recipientAccountNumber.trim(),
        amount: Number(form.amount),
        description: form.description.trim(),
      });
      // The transfer response has no updated balance; re-read the account.
      let newBalance = null;
      try {
        const refreshed = await api.get('/account');
        setAccount(refreshed);
        newBalance = refreshed.availableBalance;
      } catch {
        /* non-critical */
      }
      setResult({ success: true, message: data.message, reference: data.transactionId, status: data.status, newBalance });
      setStep('result');
    } catch (err) {
      // Stay on review; show a user-friendly error.
      const message = err instanceof ApiError && err.status >= 400 && err.status < 500 ? err.message : friendlyMessage(err);
      setResult({ success: false, message });
    } finally {
      setSubmitting(false);
    }
  }

  function startOver() {
    setForm({ recipientName: '', recipientAccountNumber: '', amount: '', description: '' });
    setErrors({});
    setResult(null);
    setStep('details');
  }

  const idx = STEPS.indexOf(step);

  return (
    <DashboardLayout>
      <div className="page-head">
        <h1 className="page-title">Transfer money</h1>
        <p className="page-subtitle">Send money to another account securely.</p>
      </div>

      <div style={styles.progress}>
        {['Details', 'Review', 'Done'].map((label, i) => {
          const active = i <= idx;
          const done = i < idx;
          return (
            <React.Fragment key={label}>
              <div style={{ ...styles.step, ...(active ? styles.stepActive : {}) }}>
                <span style={{ ...styles.stepNum, ...(active ? styles.stepNumActive : {}) }}>
                  {done ? <IconCheck width={12} height={12} stroke="#fff" /> : i + 1}
                </span>
                {label}
              </div>
              {i < 2 && <div style={{ ...styles.stepLine, ...(i < idx ? styles.stepLineActive : {}) }} />}
            </React.Fragment>
          );
        })}
      </div>

      <div style={styles.layout}>
        <div className="card card-pad" style={{ flex: '1 1 460px', minWidth: 0 }}>
          <div key={step} className="step-in">
            {step === 'details' && (
              <form onSubmit={handleContinue} noValidate>
                {account && (
                  <div style={styles.fromBox}>
                    <span style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>FROM</span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, gap: 12 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>
                        {account.accountType} · <span className="mono">{account.accountNumberMasked}</span>
                      </span>
                      <span className="mono" style={{ fontSize: 13, color: 'var(--text-mid)' }}>
                        {formatCurrency(account.availableBalance)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="field">
                  <label htmlFor="recipientName">Recipient name</label>
                  <input
                    id="recipientName"
                    value={form.recipientName}
                    onChange={(e) => updateField('recipientName', e.target.value)}
                    placeholder="Jane Doe"
                    aria-invalid={!!errors.recipientName}
                  />
                  {errors.recipientName && <span className="field-error">{errors.recipientName}</span>}
                </div>

                <div className="field">
                  <label htmlFor="recipientAccountNumber">Recipient account number</label>
                  <input
                    id="recipientAccountNumber"
                    className="mono"
                    value={form.recipientAccountNumber}
                    onChange={(e) => updateField('recipientAccountNumber', e.target.value.replace(/\D/g, ''))}
                    placeholder="4000123456789012"
                    inputMode="numeric"
                    aria-invalid={!!errors.recipientAccountNumber}
                  />
                  {errors.recipientAccountNumber && (
                    <span className="field-error">{errors.recipientAccountNumber}</span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="amount">Amount (₹)</label>
                  <input
                    id="amount"
                    className="mono"
                    value={form.amount}
                    onChange={(e) => updateField('amount', e.target.value.replace(/[^0-9.]/g, ''))}
                    placeholder="0.00"
                    inputMode="decimal"
                    style={{ height: 56, fontSize: 20 }}
                    aria-invalid={!!errors.amount}
                  />
                  <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                    {PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateField('amount', String(p))}
                        style={styles.chip}
                      >
                        ₹{p.toLocaleString('en-IN')}
                      </button>
                    ))}
                  </div>
                  {errors.amount && <span className="field-error">{errors.amount}</span>}
                </div>

                <div className="field">
                  <label htmlFor="description">Reference (optional)</label>
                  <input
                    id="description"
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="What's this for?"
                    maxLength={200}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-block" style={{ height: 48, marginTop: 4 }}>
                  Continue to review
                </button>
              </form>
            )}

            {step === 'review' && (
              <div>
                <h3 style={{ fontSize: 15, marginBottom: 4 }}>Review your transfer</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-mid)', marginBottom: 18 }}>
                  Confirm the details below before sending.
                </p>
                <div className="mono" style={styles.reviewAmount}>
                  {formatCurrency(Number(form.amount))}
                </div>
                <ReviewRow label="From" value={account ? `${account.accountType} · ${account.accountNumberMasked}` : '—'} />
                <ReviewRow label="To" value={form.recipientName} />
                <ReviewRow label="Account number" value={form.recipientAccountNumber} mono />
                <ReviewRow label="Reference" value={form.description || '—'} />

                {result && !result.success && (
                  <div style={styles.errorNotice} role="alert">
                    <div style={{ fontWeight: 600, color: 'var(--red-300)' }}>Transfer not completed</div>
                    <p style={{ fontSize: 12.5, color: 'var(--text-mid)', marginTop: 4 }}>
                      {result.message} No money has left your account.
                    </p>
                  </div>
                )}

                <div style={styles.confirmNotice}>
                  <IconShield width={15} height={15} stroke="var(--amber-300)" />
                  Check the recipient details carefully. Transfers cannot be reversed once sent.
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                  <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setStep('details')} disabled={submitting}>
                    Back
                  </button>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleConfirm} disabled={submitting}>
                    {submitting ? (
                      <>
                        <span className="spinner" /> Sending…
                      </>
                    ) : (
                      'Confirm transfer'
                    )}
                  </button>
                </div>
              </div>
            )}

            {step === 'result' && result && (
              <div style={{ textAlign: 'center', padding: '8px 0' }} className="animate-pop">
                <div
                  style={{
                    ...styles.resultIcon,
                    background: result.success ? 'rgba(34,197,94,0.13)' : 'rgba(239,68,68,0.13)',
                  }}
                >
                  <IconCheck width={26} height={26} stroke={result.success ? 'var(--green-300)' : 'var(--red-300)'} />
                </div>
                <h3 style={{ fontSize: 17, marginTop: 16 }}>{result.success ? 'Transfer sent' : 'Transfer failed'}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-mid)', marginTop: 8, lineHeight: 1.5 }}>{result.message}</p>

                {result.success && (
                  <div style={styles.resultDetails}>
                    <ReviewRow label="Reference" value={result.reference} mono />
                    <ReviewRow label="Status" value={result.status} />
                    {result.newBalance != null && (
                      <ReviewRow label="New available balance" value={formatCurrency(result.newBalance)} mono />
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="btn btn-ghost" onClick={startOver}>
                    <IconSend width={15} height={15} /> Send another
                  </button>
                  <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                    Back to dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside style={styles.rail}>
          <div className="card card-pad">
            <h4 style={{ fontSize: 13, fontWeight: 600 }}>How transfers are protected</h4>
            <ul style={styles.railList}>
              <li>Every transfer is written to the audit log</li>
              <li>Server-side balance and amount validation</li>
              <li>Unusually large transfers are flagged for review</li>
            </ul>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}

function ReviewRow({ label, value, mono }) {
  return (
    <div style={styles.reviewRow}>
      <span style={{ fontSize: 12.5, color: 'var(--text-mid)' }}>{label}</span>
      <span
        className={mono ? 'mono' : ''}
        style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-hi)', textAlign: 'right', wordBreak: 'break-word' }}
      >
        {value}
      </span>
    </div>
  );
}

const styles = {
  progress: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, flexWrap: 'wrap' },
  step: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-dim)', fontWeight: 600 },
  stepActive: { color: 'var(--text-hi)' },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-surface-2)',
    border: '1px solid var(--border)',
    color: 'var(--text-dim)',
    fontSize: 11,
    fontWeight: 700,
  },
  stepNumActive: { background: 'var(--blue-600)', color: '#fff', borderColor: 'var(--blue-600)' },
  stepLine: { flex: 1, minWidth: 14, maxWidth: 44, height: 2, background: 'var(--border)', borderRadius: 2 },
  stepLineActive: { background: 'var(--blue-600)' },
  layout: { display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' },
  rail: { flex: '1 1 240px', minWidth: 0 },
  railList: { margin: '10px 0 0', padding: '0 0 0 16px', color: 'var(--text-mid)', fontSize: 12.5, lineHeight: 1.9 },
  fromBox: {
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '12px 14px',
    marginBottom: 18,
  },
  chip: {
    padding: '6px 12px',
    borderRadius: 7,
    border: '1px solid var(--border-strong)',
    background: 'transparent',
    color: 'var(--text-mid)',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },
  reviewAmount: {
    fontSize: 40,
    fontWeight: 600,
    letterSpacing: '-0.03em',
    color: 'var(--text-hi)',
    textAlign: 'center',
    padding: '10px 0 18px',
  },
  reviewRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 16,
    padding: '11px 0',
    borderBottom: '1px solid var(--border)',
  },
  confirmNotice: {
    display: 'flex',
    gap: 8,
    alignItems: 'flex-start',
    marginTop: 18,
    padding: '11px 13px',
    borderRadius: 10,
    background: 'rgba(245,165,36,0.08)',
    border: '1px solid rgba(245,165,36,0.22)',
    color: 'var(--amber-300)',
    fontSize: 12,
    lineHeight: 1.5,
  },
  errorNotice: {
    marginTop: 16,
    padding: '12px 14px',
    borderRadius: 10,
    background: 'rgba(239,68,68,0.08)',
    border: '1px solid rgba(239,68,68,0.22)',
  },
  resultIcon: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto',
  },
  resultDetails: {
    marginTop: 18,
    textAlign: 'left',
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '4px 14px',
  },
};

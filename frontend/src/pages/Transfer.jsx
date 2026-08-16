import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api, ApiError } from '../services/api.js';
import { formatCurrency } from '../utils/format.js';
import { IconCheck, IconAlert, IconSend } from '../components/Icons.jsx';

const STEPS = ['details', 'review', 'result'];

export default function Transfer() {
  const [step, setStep] = useState('details');
  const [form, setForm] = useState({ recipientName: '', recipientAccountNumber: '', amount: '', description: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { success: bool, message }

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
    try {
      const data = await api.post('/transactions/transfer', {
        recipientName: form.recipientName.trim(),
        recipientAccountNumber: form.recipientAccountNumber.trim(),
        amount: Number(form.amount),
        description: form.description.trim(),
      });
      setResult({ success: true, message: data.message });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Transfer failed. Please try again.';
      setResult({ success: false, message });
    } finally {
      setSubmitting(false);
      setStep('result');
    }
  }

  function startOver() {
    setForm({ recipientName: '', recipientAccountNumber: '', amount: '', description: '' });
    setErrors({});
    setResult(null);
    setStep('details');
  }

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: 24, color: 'var(--navy-950)', marginBottom: 4 }}>Transfer money</h1>
      <p style={{ color: 'var(--ink-600)', fontSize: 14, marginBottom: 22 }}>Send money to another account securely.</p>

      <div style={styles.progress}>
        {['Details', 'Review', 'Confirmation'].map((label, i) => {
          const idx = STEPS.indexOf(step);
          const active = i <= idx;
          return (
            <React.Fragment key={label}>
              <div style={{ ...styles.progressStep, ...(active ? styles.progressStepActive : {}) }}>
                <span>{i + 1}</span> {label}
              </div>
              {i < 2 && <div style={{ ...styles.progressLine, ...(i < idx ? styles.progressLineActive : {}) }} />}
            </React.Fragment>
          );
        })}
      </div>

      <div className="card card-pad" style={{ maxWidth: 520 }}>
        {step === 'details' && (
          <form onSubmit={handleContinue} noValidate>
            <div className="field">
              <label htmlFor="recipientName">Recipient name</label>
              <input
                id="recipientName"
                value={form.recipientName}
                onChange={(e) => updateField('recipientName', e.target.value)}
                placeholder="Jane Doe"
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
              />
              {errors.recipientAccountNumber && <span className="field-error">{errors.recipientAccountNumber}</span>}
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
              />
              {errors.amount && <span className="field-error">{errors.amount}</span>}
            </div>

            <div className="field">
              <label htmlFor="description">Description (optional)</label>
              <input
                id="description"
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="What's this for?"
                maxLength={200}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" style={{ padding: 12, marginTop: 8 }}>
              Continue to review
            </button>
          </form>
        )}

        {step === 'review' && (
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 18 }}>Review your transfer</h3>
            <ReviewRow label="Recipient" value={form.recipientName} />
            <ReviewRow label="Account number" value={form.recipientAccountNumber} mono />
            <ReviewRow label="Amount" value={formatCurrency(Number(form.amount))} mono emphasize />
            <ReviewRow label="Description" value={form.description || '—'} />

            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setStep('details')} disabled={submitting}>
                Back
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleConfirm} disabled={submitting}>
                {submitting ? 'Processing…' : 'Confirm transfer'}
              </button>
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div
              style={{
                ...styles.resultIcon,
                background: result.success ? 'var(--green-100)' : 'var(--red-100)',
              }}
            >
              {result.success ? (
                <IconCheck width={26} height={26} stroke="var(--green-600)" />
              ) : (
                <IconAlert width={26} height={26} stroke="var(--red-600)" />
              )}
            </div>
            <h3 style={{ fontSize: 17, marginTop: 16 }}>{result.success ? 'Transfer successful' : 'Transfer failed'}</h3>
            <p style={{ fontSize: 14, color: 'var(--ink-600)', marginTop: 8 }}>{result.message}</p>
            <button className="btn btn-dark" style={{ marginTop: 22 }} onClick={startOver}>
              <IconSend width={16} height={16} /> Make another transfer
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function ReviewRow({ label, value, mono, emphasize }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
      <span style={{ fontSize: 13.5, color: 'var(--ink-600)' }}>{label}</span>
      <span
        className={mono ? 'mono' : ''}
        style={{ fontSize: 13.5, fontWeight: emphasize ? 700 : 500, color: 'var(--navy-950)' }}
      >
        {value}
      </span>
    </div>
  );
}

const styles = {
  progress: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  progressStep: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13,
    color: 'var(--ink-400)',
    fontWeight: 600,
  },
  progressStepActive: {
    color: 'var(--navy-950)',
  },
  progressLine: {
    width: 32,
    height: 2,
    background: 'var(--line)',
  },
  progressLineActive: {
    background: 'var(--blue-500)',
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
};

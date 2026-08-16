import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api, ApiError } from '../services/api.js';
import { formatDate } from '../utils/format.js';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ fullName: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await api.get('/profile');
        setProfile(data);
      } catch {
        setNotice('Unable to load profile.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function startEdit() {
    setForm({ fullName: profile.fullName, phone: '' });
    setErrors({});
    setNotice('');
  }

  function validate() {
    const errs = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) errs.fullName = 'Enter your full name.';
    if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = 'Enter a valid 10-digit phone number.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setNotice('');
    try {
      await api.put('/profile', { fullName: form.fullName.trim(), phone: form.phone.trim() });
      const refreshed = await api.get('/profile');
      setProfile(refreshed);
      setForm(null);
      setNotice('Profile updated successfully.');
    } catch (err) {
      setNotice(err instanceof ApiError ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: 24, color: 'var(--navy-950)', marginBottom: 4 }}>Profile</h1>
      <p style={{ color: 'var(--ink-600)', fontSize: 14, marginBottom: 22 }}>Manage your personal and account details.</p>

      {loading && <p style={{ color: 'var(--ink-400)' }}>Loading profile…</p>}

      {!loading && profile && (
        <div className="card card-pad" style={{ maxWidth: 560 }}>
          {notice && (
            <div
              style={{
                fontSize: 13.5,
                padding: '10px 12px',
                borderRadius: 8,
                marginBottom: 18,
                background: notice.includes('success') ? 'var(--green-100)' : 'var(--red-100)',
                color: notice.includes('success') ? 'var(--green-600)' : 'var(--red-600)',
              }}
            >
              {notice}
            </div>
          )}

          {!form && (
            <>
              <InfoRow label="Full name" value={profile.fullName} />
              <InfoRow label="Email" value={profile.email} />
              <InfoRow label="Phone" value={profile.phoneMasked} mono />
              <InfoRow label="Account number" value={profile.accountNumberMasked} mono />
              <InfoRow label="Account type" value={profile.accountType} />
              <InfoRow label="Last login" value={formatDate(profile.lastLoginAt)} />

              <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={startEdit}>
                Edit profile
              </button>
            </>
          )}

          {form && (
            <form onSubmit={handleSave} noValidate>
              <div className="field">
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                />
                {errors.fullName && <span className="field-error">{errors.fullName}</span>}
              </div>
              <div className="field">
                <label htmlFor="phone">Phone number</label>
                <input
                  id="phone"
                  className="mono"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))}
                  placeholder="10-digit mobile number"
                  inputMode="numeric"
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
                <span className="field-hint">We'll only show the last 2 digits after saving.</span>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setForm(null)} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

function InfoRow({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
      <span style={{ fontSize: 13.5, color: 'var(--ink-600)' }}>{label}</span>
      <span className={mono ? 'mono' : ''} style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--navy-950)' }}>
        {value}
      </span>
    </div>
  );
}

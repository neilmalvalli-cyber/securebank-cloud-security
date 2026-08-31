import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { api, ApiError, friendlyMessage } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import { IconCheck, IconLock, IconShield, IconAlert } from '../components/Icons.jsx';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [security, setSecurity] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { ok, text }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [p, s, a] = await Promise.all([
          api.get('/profile'),
          api.get('/security').catch(() => null),
          api.get('/security/alerts').catch(() => ({ alerts: [] })),
        ]);
        if (cancelled) return;
        setProfile(p);
        setFullName(p.fullName || '');
        setSecurity(s);
        setEvents((a?.alerts || []).slice(0, 4));
      } catch (err) {
        if (!cancelled) setLoadError(friendlyMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const dirty = profile && (fullName !== profile.fullName || phone !== '');

  function validate() {
    const errs = {};
    if (!fullName.trim() || fullName.trim().length < 2) errs.fullName = 'Enter your full name.';
    if (!/^\d{10}$/.test(phone.trim())) errs.phone = 'Enter your 10-digit phone number to save changes.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function discard() {
    setFullName(profile.fullName || '');
    setPhone('');
    setErrors({});
    setNotice(null);
  }

  async function save(e) {
    e.preventDefault();
    setNotice(null);
    if (!validate()) return;
    setSaving(true);
    try {
      await api.put('/profile', { fullName: fullName.trim(), phone: phone.trim() });
      const refreshed = await api.get('/profile');
      setProfile(refreshed);
      setFullName(refreshed.fullName || '');
      setPhone('');
      setNotice({ ok: true, text: 'Your details were updated.' });
    } catch (err) {
      const msg = err instanceof ApiError && err.status >= 400 && err.status < 500 ? err.message : friendlyMessage(err);
      setNotice({ ok: false, text: msg });
    } finally {
      setSaving(false);
    }
  }

  const initial = (profile?.fullName || 'U').charAt(0);

  return (
    <DashboardLayout>
      <div className="page-head">
        <h1 className="page-title">Profile &amp; security</h1>
        <p className="page-subtitle">Manage your personal details and review account protection.</p>
      </div>

      {loading && (
        <div className="card card-pad" style={{ maxWidth: 640 }}>
          <div className="skeleton skeleton-line" style={{ width: 200, height: 18 }} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton skeleton-line" style={{ margin: '18px 0' }} />
          ))}
        </div>
      )}

      {!loading && loadError && (
        <div className="card card-pad" style={{ maxWidth: 460 }}>
          <div style={{ fontWeight: 600 }}>Couldn't load your profile</div>
          <p style={{ fontSize: 13, color: 'var(--text-mid)', marginTop: 6 }}>{loadError}</p>
        </div>
      )}

      {!loading && profile && (
        <div style={styles.grid}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
            <div className="card">
              <div style={styles.identity}>
                <div style={styles.avatar}>{initial}</div>
                <div style={{ minWidth: 0 }}>
                  <p style={styles.identityName}>{profile.fullName}</p>
                  <p style={styles.identityMeta}>
                    {profile.email} · {profile.accountType || 'Account'}
                  </p>
                </div>
              </div>

              <form onSubmit={save} style={{ padding: '18px 22px 22px' }}>
                {notice && (
                  <div
                    className="animate-fade"
                    style={{ ...styles.notice, ...(notice.ok ? styles.noticeOk : styles.noticeErr) }}
                  >
                    {notice.ok ? (
                      <IconCheck width={15} height={15} stroke="var(--green-300)" />
                    ) : (
                      <IconAlert width={15} height={15} stroke="var(--red-300)" />
                    )}
                    {notice.text}
                  </div>
                )}

                <div className="field">
                  <label htmlFor="fullName">Full name</label>
                  <input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    aria-invalid={!!errors.fullName}
                  />
                  {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                </div>

                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" value={profile.email} readOnly disabled />
                  <span className="field-hint">Contact support to change the email on your account.</span>
                </div>

                <div className="field">
                  <label htmlFor="phone">Phone number</label>
                  <input
                    id="phone"
                    className="mono"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder={profile.phoneMasked || '10-digit mobile number'}
                    inputMode="numeric"
                    aria-invalid={!!errors.phone}
                  />
                  {errors.phone ? (
                    <span className="field-error">{errors.phone}</span>
                  ) : (
                    <span className="field-hint">
                      Currently {profile.phoneMasked || 'not set'}. Re-enter your number to save any change.
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ flex: 1 }}
                    onClick={discard}
                    disabled={saving || !dirty}
                  >
                    Discard
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving || !dirty}>
                    {saving ? (
                      <>
                        <span className="spinner" /> Saving…
                      </>
                    ) : (
                      'Save changes'
                    )}
                  </button>
                </div>
              </form>
            </div>

            <div className="card">
              <div style={styles.cardHead}>
                <h3 className="section-title">Recent security activity</h3>
              </div>
              <div style={{ padding: '6px 22px 18px' }}>
                {events.length === 0 && (
                  <p style={{ fontSize: 13, color: 'var(--text-dim)', padding: '14px 0' }}>
                    No security events recorded.
                  </p>
                )}
                {events.map((ev, i) => (
                  <div
                    key={ev.id}
                    style={{ ...styles.eventRow, borderBottom: i === events.length - 1 ? 'none' : '1px solid var(--border)' }}
                  >
                    <span style={{ ...styles.eventDot, background: severityColor(ev.severity) }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12.5, fontWeight: 500 }}>{ev.message}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{formatDate(ev.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
            <div className="card card-pad">
              <h3 className="section-title" style={{ marginBottom: 14 }}>
                Account protection
              </h3>
              <SecList
                icon={IconLock}
                label="Multi-factor authentication"
                ok={security?.mfaEnabled}
                value={security?.mfaEnabled ? 'Active' : 'Not set up'}
              />
              <SecList
                icon={IconShield}
                label="Protection status"
                ok={security?.accountProtectionStatus === 'Strong'}
                value={security?.accountProtectionStatus || '—'}
              />
              <SecList
                icon={IconCheck}
                label="Password age"
                ok={Number.isFinite(security?.passwordAgeDays) && security.passwordAgeDays <= 180}
                value={Number.isFinite(security?.passwordAgeDays) ? `${security.passwordAgeDays} days` : '—'}
                last
              />
            </div>

            <div className="card card-pad">
              <h3 className="section-title" style={{ marginBottom: 10 }}>
                Session
              </h3>
              <p style={{ fontSize: 12.5, color: 'var(--text-mid)', lineHeight: 1.6 }}>
                Last sign-in <span className="mono">{formatDate(profile.lastLoginAt)}</span>. Active sessions:{' '}
                <span className="mono">{security?.activeSessions ?? '—'}</span>. Sessions end automatically after 30
                minutes of inactivity.
              </p>
            </div>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}

function SecList({ icon: Icon, label, value, ok, last }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: last ? 'none' : '1px solid var(--border)' }}>
      <span style={styles.secIcon}>
        <Icon width={15} height={15} stroke="var(--blue-400)" />
      </span>
      <span style={{ flex: 1, fontSize: 12.5, color: 'var(--text-mid)' }}>{label}</span>
      <span className={`badge ${ok ? 'badge-green' : 'badge-amber'}`}>{value}</span>
    </div>
  );
}

function severityColor(s) {
  if (s === 'high') return 'var(--red-500)';
  if (s === 'medium') return 'var(--amber-500)';
  if (s === 'low') return 'var(--blue-500)';
  return 'var(--text-dim)';
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)',
    gap: 20,
    alignItems: 'start',
  },
  identity: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '20px 22px',
    borderBottom: '1px solid var(--border)',
    background: 'linear-gradient(140deg, rgba(21,101,255,0.12), transparent 70%)',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    background: 'linear-gradient(140deg, var(--blue-600), #0a2f7a)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 18,
    flexShrink: 0,
    textTransform: 'uppercase',
  },
  identityName: { fontSize: 16, fontWeight: 700, color: 'var(--text-hi)' },
  identityMeta: {
    fontSize: 12.5,
    color: 'var(--text-dim)',
    marginTop: 3,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  notice: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 12.5,
    fontWeight: 500,
    padding: '10px 13px',
    borderRadius: 9,
    marginBottom: 16,
  },
  noticeOk: { background: 'rgba(34,197,94,0.1)', color: 'var(--green-300)', border: '1px solid rgba(34,197,94,0.22)' },
  noticeErr: { background: 'rgba(239,68,68,0.1)', color: 'var(--red-300)', border: '1px solid rgba(239,68,68,0.22)' },
  cardHead: { padding: '16px 22px', borderBottom: '1px solid var(--border)' },
  eventRow: { display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 0' },
  eventDot: { width: 7, height: 7, borderRadius: '50%', marginTop: 5, flexShrink: 0 },
  secIcon: {
    width: 28,
    height: 28,
    borderRadius: 7,
    background: 'rgba(21,101,255,0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
};

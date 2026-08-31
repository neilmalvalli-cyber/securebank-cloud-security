import React from 'react';

const ACCENTS = {
  blue: { bg: 'rgba(21,101,255,0.14)', fg: 'var(--blue-400)' },
  green: { bg: 'rgba(34,197,94,0.13)', fg: 'var(--green-300)' },
  amber: { bg: 'rgba(245,165,36,0.13)', fg: 'var(--amber-300)' },
  red: { bg: 'rgba(239,68,68,0.13)', fg: 'var(--red-300)' },
  cyan: { bg: 'rgba(0,180,255,0.12)', fg: '#7fdcff' },
};

export default function StatCard({ label, value, sub, icon: Icon, accent = 'blue' }) {
  const a = ACCENTS[accent] || ACCENTS.blue;
  return (
    <div className="card card-hover" style={styles.card}>
      <div style={styles.top}>
        <p style={styles.label}>{label}</p>
        {Icon && (
          <div style={{ ...styles.iconWrap, background: a.bg }}>
            <Icon width={15} height={15} stroke={a.fg} />
          </div>
        )}
      </div>
      <p style={styles.value}>{value}</p>
      {sub && <p style={styles.sub}>{sub}</p>}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card" style={styles.card}>
      <div className="skeleton skeleton-line" style={{ width: '55%' }} />
      <div className="skeleton" style={{ height: 24, width: '68%', marginTop: 14 }} />
      <div className="skeleton skeleton-line" style={{ width: '40%', marginTop: 12 }} />
    </div>
  );
}

const styles = {
  card: {
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    padding: '17px 19px 15px',
  },
  top: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  label: {
    fontSize: 12,
    color: 'var(--text-mid)',
    fontWeight: 600,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  value: {
    fontFamily: 'var(--font-mono)',
    fontSize: 24,
    fontWeight: 600,
    color: 'var(--text-hi)',
    marginTop: 12,
    letterSpacing: '-0.02em',
    lineHeight: 1.15,
    wordBreak: 'break-word',
  },
  sub: {
    fontSize: 12,
    color: 'var(--text-dim)',
    marginTop: 7,
  },
};

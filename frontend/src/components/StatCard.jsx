import React from 'react';

export default function StatCard({ label, value, sub, icon: Icon, accent = 'blue' }) {
  return (
    <div className="card card-pad" style={styles.card}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <p style={styles.label}>{label}</p>
        {Icon && (
          <div style={{ ...styles.iconWrap, background: `var(--${accent}-100)` }}>
            <Icon width={16} height={16} stroke={`var(--${accent}-500, var(--${accent}-600))`} />
          </div>
        )}
      </div>
      <p style={styles.value}>{value}</p>
      {sub && <p style={styles.sub}>{sub}</p>}
    </div>
  );
}

const styles = {
  card: {
    minWidth: 0,
  },
  label: {
    fontSize: 12.5,
    color: 'var(--ink-600)',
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
    fontSize: 26,
    fontWeight: 600,
    color: 'var(--navy-950)',
    marginTop: 10,
  },
  sub: {
    fontSize: 12.5,
    color: 'var(--ink-400)',
    marginTop: 6,
  },
};

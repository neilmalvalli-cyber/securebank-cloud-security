export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * The backend stores timestamps as UTC but they can arrive in two
 * shapes: SQLite's own `datetime('now')` format ("YYYY-MM-DD HH:MM:SS",
 * no timezone marker) and full ISO-8601 strings ("...T...Z") from
 * anywhere timestamps are generated in JS. Both represent UTC instants,
 * so this normalizes either shape into something `Date` can parse
 * reliably instead of assuming one specific format.
 */
function parseServerDate(dateStr) {
  if (!dateStr) return null;
  if (dateStr instanceof Date) {
    return Number.isNaN(dateStr.getTime()) ? null : dateStr;
  }

  const str = String(dateStr).trim();
  if (!str) return null;

  // Already has a timezone marker (Z or +hh:mm/-hh:mm) - parse as-is.
  const hasTimezone = /Z$|[+-]\d{2}:?\d{2}$/.test(str);
  const normalized = hasTimezone ? str.replace(' ', 'T') : `${str.replace(' ', 'T')}Z`;

  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(dateStr) {
  const d = parseServerDate(dateStr);
  if (!d) return 'Not available';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(dateStr) {
  const d = parseServerDate(dateStr);
  if (!d) return 'Not available';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

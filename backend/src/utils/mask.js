/**
 * Masking helpers for sensitive data (PII / account data).
 * Used to make sure raw sensitive values never leave the server
 * unless explicitly required.
 */

export function maskAccountNumber(accountNumber) {
  if (!accountNumber) return null;
  const str = String(accountNumber);
  const last4 = str.slice(-4);
  return `**** **** ${last4}`;
}

export function maskPhone(phone) {
  if (!phone) return null;
  const str = String(phone);
  const last2 = str.slice(-2);
  return `${'*'.repeat(Math.max(str.length - 2, 0))}${last2}`;
}

export function maskEmail(email) {
  if (!email) return null;
  const [local, domain] = String(email).split('@');
  if (!domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(local.length - 2, 1))}@${domain}`;
}

export function maskIp(ip) {
  if (!ip) return null;
  // Keep it recognizable for demo/audit purposes but this is where
  // stricter masking/redaction could be added later.
  return ip;
}

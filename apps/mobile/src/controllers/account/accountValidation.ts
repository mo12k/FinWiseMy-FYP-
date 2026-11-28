/**
 * Simple on-screen checks for quick feedback. The backend repeats every check (NFR-06)
 * and Supabase Auth is the authority for password rules (NFR-01).
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

/** NFR-01: at least 8 characters with uppercase, lowercase, a digit and a symbol. */
export function meetsPasswordRules(value: string): boolean {
  return value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);
}

/** NFR-01 / UC-05 C1: a wallet PIN is exactly 6 digits. */
export function isValidPin(value: string): boolean {
  return /^\d{6}$/.test(value);
}

/**
 * UC-04 C1: estimated monthly income is optional. Empty means "not set" (null).
 * Otherwise a non-negative amount with at most 2 decimals; anything else is undefined (invalid).
 */
export function parseIncome(value: string): number | null | undefined {
  const text = value.trim().replace(/,/g, '');
  if (text === '') return null;
  return /^\d+(\.\d{1,2})?$/.test(text) ? Number(text) : undefined;
}

/**
 * Malaysian mobile number in any common form: 012-345 6789, 0123456789, +60 12-345 6789, 60123456789.
 * Returns the one international format (+60…) or null (NFR-09).
 */
export function toMalaysianMobile(value: string): string | null {
  const digits = value.replace(/[\s-]/g, '').replace(/^\+/, '');
  const national = digits.startsWith('60') ? digits.slice(2) : digits.startsWith('0') ? digits.slice(1) : null;
  if (!national || !/^\d+$/.test(national)) return null;
  // 1X followed by 7 digits (10/12/13/14/16/17/18/19), or 11 followed by 8 digits.
  const valid = /^1[02-46-9]\d{7}$/.test(national) || /^11\d{8}$/.test(national);
  return valid ? `+60${national}` : null;
}

/** +60123456789 → "+60 12-345 6789" for display. Any other text is returned unchanged. */
export function formatMalaysianMobile(international: string): string {
  const match = /^\+60(1\d)(\d{3,4})(\d{4})$/.exec(international);
  return match ? `+60 ${match[1]}-${match[2]} ${match[3]}` : international;
}

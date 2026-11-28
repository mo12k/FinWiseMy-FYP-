/**
 * NFR-11 display formats, used by every screen.
 * - Amounts: "RM 1,234.56" (always two decimals, comma thousands separator)
 * - Dates: "DD/MM/YYYY"
 */
export function formatRM(amount: number): string {
  const sign = amount < 0 ? '−' : '';
  const fixed = Math.abs(amount).toFixed(2);
  const [whole, cents] = fixed.split('.');
  return `${sign}RM ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

/** Date or ISO string → DD/MM/YYYY (local time). */
export function formatDate(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

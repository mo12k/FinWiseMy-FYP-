/**
 * NFR-11 display formats for the admin portal (same rules as the mobile app).
 * - Amounts: "RM 1,234.56"
 * - Dates: "DD/MM/YYYY"
 */
export function formatRM(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  const [whole, cents] = Math.abs(amount).toFixed(2).split(".");
  return `${sign}RM ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${cents}`;
}

export function formatDate(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

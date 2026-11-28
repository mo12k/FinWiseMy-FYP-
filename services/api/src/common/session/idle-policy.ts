/**
 * NFR-04 idle timeout rules (pure functions, so they are easy to test).
 *
 * - A session is expired when the last user-initiated request was more than
 *   `idleMinutes` ago.
 * - Activity is written only when the stored value is older than 1 minute,
 *   so most requests do not cause a database write.
 * - Token refresh calls `isIdleExpired` only and never records activity.
 */
export const ACTIVITY_WRITE_INTERVAL_MS = 60_000;

export function isIdleExpired(lastActiveAt: Date | null, now: Date, idleMinutes: number): boolean {
  if (!lastActiveAt) return false;
  return now.getTime() - lastActiveAt.getTime() > idleMinutes * 60_000;
}

export function shouldRecordActivity(lastActiveAt: Date | null, now: Date): boolean {
  if (!lastActiveAt) return true;
  return now.getTime() - lastActiveAt.getTime() > ACTIVITY_WRITE_INTERVAL_MS;
}

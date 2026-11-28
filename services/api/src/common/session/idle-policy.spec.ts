import { isIdleExpired, shouldRecordActivity } from './idle-policy.js';

const at = (iso: string) => new Date(iso);
const now = at('2026-11-27T10:30:00Z');

describe('NFR-04 idle policy', () => {
  it('is not expired at exactly 30 minutes, expired just after', () => {
    expect(isIdleExpired(at('2026-11-27T10:00:00Z'), now, 30)).toBe(false);
    expect(isIdleExpired(at('2026-11-27T09:59:59Z'), now, 30)).toBe(true);
  });

  it('treats a user with no recorded activity yet as not expired', () => {
    expect(isIdleExpired(null, now, 30)).toBe(false);
  });

  it('records activity only when the stored value is older than 1 minute', () => {
    expect(shouldRecordActivity(at('2026-11-27T10:29:30Z'), now)).toBe(false);
    expect(shouldRecordActivity(at('2026-11-27T10:29:00Z'), now)).toBe(false);
    expect(shouldRecordActivity(at('2026-11-27T10:28:59Z'), now)).toBe(true);
    expect(shouldRecordActivity(null, now)).toBe(true);
  });
});

import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

/**
 * Normalises a Malaysian mobile number to +60... (NFR-06 / NFR-09). Accepts "012-345 6789", "60123456789" or
 * "+60123456789". Returns null if it is not a valid Malaysian mobile number.
 * Uses the `max` metadata, which knows number types (the default `min` build has none).
 */
export function toMalaysianE164(raw: string): string | null {
  const parsed = parsePhoneNumberFromString(raw.trim(), 'MY');
  if (!parsed || parsed.country !== 'MY' || !parsed.isValid() || parsed.getType() !== 'MOBILE') return null;
  return parsed.number;
}

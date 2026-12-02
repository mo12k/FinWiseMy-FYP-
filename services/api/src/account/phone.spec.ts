import { toMalaysianE164 } from './phone.js';

describe('toMalaysianE164 (UC-01 M6, NFR-06 / NFR-09)', () => {
  it.each([
    ['012-345 6789', '+60123456789'],
    ['+60123456789', '+60123456789'],
    ['0123456789', '+60123456789'],
    ['012 345 6789', '+60123456789'],
    ['60123456789', '+60123456789'],
    ['011-12345678', '+601112345678'],
  ])('accepts %s and stores %s', (raw, e164) => {
    expect(toMalaysianE164(raw)).toBe(e164);
  });

  it.each([
    ['a landline', '03-1234 5678'],
    ['too short', '012-345'],
    ['too long', '012-3456789012'],
    ['letters', 'abcdefghij'],
    ['empty', ''],
    ['only spaces', '   '],
    ['a Singapore number', '+65 9123 4567'],
  ])('rejects %s (%s)', (_label, raw) => {
    expect(toMalaysianE164(raw)).toBeNull();
  });
});

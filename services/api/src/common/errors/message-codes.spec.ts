import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_API_CODES, ApiCode } from './message-codes.js';
import { CommonCode } from './app-error.js';
import { SessionCode } from '../guards/session.guard.js';

/** M-codes in the use case document, e.g. "UC01_M7". */
function documentCodes(): Set<string> {
  const text = readFileSync(join(import.meta.dirname, '../../../../../docs/usecases/UC-01-07_account_management.md'), 'utf8');
  const codes = new Set<string>();
  let useCase = '';
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^## UC-(\d{2}) /);
    if (heading) useCase = `UC${heading[1]}`;
    const row = line.match(/^\| (M\d+) \| .+ \|$/);
    if (useCase && row) codes.add(`${useCase}_${row[1]}`);
  }
  return codes;
}

describe('backend message codes', () => {
  it('only uses M-codes that exist in the use case document', () => {
    const known = documentCodes();
    const missing = ALL_API_CODES.filter(code => !code.startsWith('COMMON_') && !known.has(code));
    expect(missing).toEqual([]);
  });

  it('never sends UC06_M3 (removed by the [REPORT FIX])', () => {
    expect(ALL_API_CODES).not.toContain('UC06_M3');
  });

  it('matches the codes already used by the error filter and session guard', () => {
    expect(ApiCode.COMMON).toEqual(CommonCode && { ServerError: CommonCode.ServerError, TooManyRequests: CommonCode.TooManyRequests, InvalidRequest: CommonCode.InvalidRequest });
    expect(SessionCode).toEqual({ Expired: ApiCode.UC03.SessionExpired, Suspended: ApiCode.UC02.Suspended });
  });
});

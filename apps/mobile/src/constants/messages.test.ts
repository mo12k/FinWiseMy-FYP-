/// <reference types="node" />
// Node types are enabled for this test only: it reads the use case document from disk.
import {readFileSync} from 'fs';
import {join} from 'path';
import {COMMON, MESSAGES, messageFor} from './messages';

/** Reads the M-code tables from the use case document (the report wording). */
function messagesFromUseCaseDocument(): Record<string, string> {
  const text = readFileSync(join(__dirname, '../../../../docs/usecases/UC-01-07_account_management.md'), 'utf8');
  const found: Record<string, string> = {};
  let useCase = '';
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^## UC-(\d{2}) /);
    if (heading) useCase = `UC${heading[1]}`;
    const row = line.match(/^\| (M\d+) \| (.+) \|$/); // struck-out rows (~~M3~~) do not match
    if (useCase && row) found[`${useCase}_${row[1]}`] = row[2];
  }
  return found;
}

describe('account messages', () => {
  const fromDocument = messagesFromUseCaseDocument();
  const useCaseCodes = Object.keys(MESSAGES).filter(code => code.startsWith('UC'));

  it('has every M-code of UC-01..UC-07 word for word, and no extra ones', () => {
    expect(Object.keys(fromDocument).length).toBe(49); // UC01 9 (no M9), UC02 10, UC03 2, UC04 12, UC05 10, UC06 4, UC07 2
    expect(useCaseCodes.sort()).toEqual(Object.keys(fromDocument).sort());
    for (const code of useCaseCodes) expect([code, MESSAGES[code as keyof typeof MESSAGES]]).toEqual([code, fromDocument[code]]);
  });

  it('follows the [REPORT FIX]: UC-06 has no M3 (no contact field)', () => {
    expect('UC06_M3' in MESSAGES).toBe(false);
  });

  it('has the four shared COMMON messages with the confirmed wording', () => {
    expect(MESSAGES.COMMON_NETWORK).toBe('Unable to connect. Please check your internet connection and try again.');
    expect(MESSAGES.COMMON_SERVER_ERROR).toBe('Something went wrong. Please try again later.');
    expect(MESSAGES.COMMON_TOO_MANY_REQUESTS).toBe('Too many attempts. Please wait 15 minutes and try again.');
    expect(MESSAGES.COMMON_INVALID_REQUEST).toBe('Something went wrong. Please try again.');
  });

  it('turns backend codes into text, unknown codes into the general message', () => {
    expect(messageFor('UC01_M7')).toBe('This email address is already registered.');
    expect(messageFor('NOT_A_CODE')).toBe(COMMON.INVALID_REQUEST);
  });
});

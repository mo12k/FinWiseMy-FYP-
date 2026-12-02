import { vi } from 'vitest';
import { createValidationPipe } from '../common/validation/validation.pipe.js';
import { AccountController } from './account.controller.js';
import type { AuthenticationService } from './authentication.service.js';
import { registerSchema } from './dto/register.dto.js';

const valid = { email: 'a@example.com', displayName: 'Ali', phone: '012-345 6789', password: 'Secret#123' };
const pipe = createValidationPipe();
const check = (body: unknown) => pipe.transform(body, { type: 'body', metatype: Object, data: undefined, schema: registerSchema } as never);
const codeOf = (body: unknown) => check(body).then(() => null, (e: { code: string }) => e.code);

describe('AccountController.register (UC-01)', () => {
  it('maps each bad field to its UC-01 message code', async () => {
    expect(await codeOf({ ...valid, email: 'nope' })).toBe('UC01_M2');
    expect(await codeOf({ ...valid, displayName: '   ' })).toBe('UC01_M3');
    expect(await codeOf({ ...valid, password: 'abcdefgh' })).toBe('UC01_M4');
    expect(await codeOf({ ...valid, phone: '' })).toBe('UC01_M6');
    expect(await codeOf({ ...valid, email: undefined })).toBe('UC01_M2');
  });

  it('accepts a valid body and makes exactly one service call', async () => {
    const result = { user: { userId: 'u1', email: 'a@example.com', displayName: 'Ali' }, session: { accessToken: 'a', refreshToken: 'r', expiresAt: 1 } };
    const registerAccount = vi.fn(async () => result);
    const controller = new AccountController({ registerAccount } as unknown as AuthenticationService);

    const dto = (await check(valid)) as typeof valid;
    await expect(controller.register(dto)).resolves.toBe(result);
    expect(registerAccount).toHaveBeenCalledTimes(1);
    expect(registerAccount).toHaveBeenCalledWith(dto);
  });
});

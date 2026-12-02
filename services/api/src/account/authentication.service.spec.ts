import { vi } from 'vitest';
import { AppError } from '../common/errors/app-error.js';
import type { AuthResult, SignedIn, SupabaseAuthGateway } from '../common/supabase/supabase-auth.gateway.js';
import { AuthenticationService } from './authentication.service.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { UserModel } from './user.model.js';
import type { CreateUserResult, UserRecord } from './user.types.js';

const dto: RegisterDto = {
  email: ' Ali@Example.com ',
  displayName: ' Ali ',
  phone: '012-345 6789',
  password: 'Secret#123',
};
const signedIn: SignedIn = {
  identity: { userId: 'u1', email: 'ali@example.com', providers: ['email'] },
  session: { accessToken: 'at', refreshToken: 'rt', expiresAt: 123 },
};
const existing = { userId: 'other' } as UserRecord;
const stored = { userId: 'u1' } as UserRecord;

function setup(options: { signUp?: AuthResult<SignedIn>; create?: CreateUserResult; byEmail?: UserRecord | null; byPhone?: UserRecord | null } = {}) {
  const users = {
    findByEmail: vi.fn(async () => options.byEmail ?? null),
    findByPhone: vi.fn(async () => options.byPhone ?? null),
    create: vi.fn(async () => options.create ?? ({ ok: true, value: stored } as CreateUserResult)),
  };
  const auth = {
    signUp: vi.fn(async () => options.signUp ?? ({ ok: true, value: signedIn } as AuthResult<SignedIn>)),
    deleteUser: vi.fn(async () => ({ ok: true, value: undefined }) as AuthResult<void>),
  };
  const service = new AuthenticationService(users as unknown as UserModel, auth as unknown as SupabaseAuthGateway);
  return { service, users, auth };
}

const expectCode = async (promise: Promise<unknown>, code: string) => {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(AppError);
  expect((error as AppError).code).toBe(code);
};

describe('AuthenticationService.registerAccount (UC-01)', () => {
  it('creates the account with a lowercase email and a +60 phone', async () => {
    const { service, users, auth } = setup();
    const result = await service.registerAccount(dto);

    expect(auth.signUp).toHaveBeenCalledWith('ali@example.com', 'Secret#123');
    expect(users.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'u1', email: 'ali@example.com', displayName: 'Ali', phoneE164: '+60123456789' }),
    );
    expect(result).toEqual({ user: { userId: 'u1', email: 'ali@example.com', displayName: 'Ali' }, session: signedIn.session });
    expect(JSON.stringify(users.create.mock.calls)).not.toContain('Secret#123');
  });

  it('rejects an invalid phone (M6) before touching anything', async () => {
    const { service, users, auth } = setup();
    await expectCode(service.registerAccount({ ...dto, phone: '12345' }), 'UC01_M6');
    expect(users.findByEmail).not.toHaveBeenCalled();
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('rejects a duplicate email (M7) without calling Supabase Auth', async () => {
    const { service, auth } = setup({ byEmail: existing });
    await expectCode(service.registerAccount(dto), 'UC01_M7');
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('rejects a duplicate phone (M8) without calling Supabase Auth', async () => {
    const { service, auth } = setup({ byPhone: existing });
    await expectCode(service.registerAccount(dto), 'UC01_M8');
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('maps Supabase email_exists (race on email) to M7 and weak_password to M4', async () => {
    await expectCode(setup({ signUp: { ok: false, reason: 'email_exists' } }).service.registerAccount(dto), 'UC01_M7');
    await expectCode(setup({ signUp: { ok: false, reason: 'weak_password' } }).service.registerAccount(dto), 'UC01_M4');
  });

  it('race on phone: unique index rejects create, the auth user is deleted, result is M8', async () => {
    const { service, auth } = setup({ create: { ok: false, reason: 'phone_taken' } });
    await expectCode(service.registerAccount(dto), 'UC01_M8');
    expect(auth.deleteUser).toHaveBeenCalledTimes(1);
    expect(auth.deleteUser).toHaveBeenCalledWith('u1');
  });

  it('race on email at create time gives M7 and cleans up', async () => {
    const { service, auth } = setup({ create: { ok: false, reason: 'email_taken' } });
    await expectCode(service.registerAccount(dto), 'UC01_M7');
    expect(auth.deleteUser).toHaveBeenCalledWith('u1');
  });

  it('cleans up and answers 500 when create fails for another reason', async () => {
    const { service, auth } = setup({ create: { ok: false, reason: 'unavailable' } });
    await expectCode(service.registerAccount(dto), 'COMMON_SERVER_ERROR');
    expect(auth.deleteUser).toHaveBeenCalledWith('u1');
  });

  it('still reports the original error when the clean-up itself fails', async () => {
    const { service, auth } = setup({ create: { ok: false, reason: 'phone_taken' } });
    auth.deleteUser.mockRejectedValueOnce(new Error('network'));
    await expectCode(service.registerAccount(dto), 'UC01_M8');
  });
});

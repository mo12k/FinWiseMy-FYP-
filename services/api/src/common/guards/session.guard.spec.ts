import { vi } from 'vitest';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppConfig } from '../config/app-config.js';
import { AppError } from '../errors/app-error.js';
import type { AuthIdentity, AuthResult, SupabaseAuthGateway } from '../supabase/supabase-auth.gateway.js';
import { CurrentSession, SessionGuard, SessionUserState, SessionUserStore } from './session.guard.js';

const NOW = new Date('2026-11-27T10:30:00Z');
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);
const identity: AuthIdentity = { userId: 'user-1', email: 'a@example.com', providers: ['email'] };

function setup(options: { state?: SessionUserState | null; tokenValid?: boolean; allowWithoutAccount?: boolean } = {}) {
  const getUser = vi.fn<(token: string) => Promise<AuthResult<AuthIdentity>>>()
    .mockResolvedValue(options.tokenValid === false ? { ok: false, reason: 'invalid_session' } : { ok: true, value: identity });
  const signOut = vi.fn<(token: string) => Promise<AuthResult<void>>>().mockResolvedValue({ ok: true, value: undefined });
  const auth = { getUser, signOut } as unknown as SupabaseAuthGateway;
  const state = options.state === undefined ? { accountStatus: 'active' as const, lastActiveAt: minutesAgo(5) } : options.state;
  const recordActivity = vi.fn<SessionUserStore['recordActivity']>().mockResolvedValue(undefined);
  const store: SessionUserStore = {
    findSessionState: vi.fn<SessionUserStore['findSessionState']>().mockResolvedValue(state),
    recordActivity,
  };
  const config = { sessionIdleMinutes: 30 } as AppConfig;
  const reflector = { getAllAndOverride: () => options.allowWithoutAccount ?? false } as unknown as Reflector;
  const guard = new SessionGuard(auth, store, config, reflector);
  vi.spyOn(guard as unknown as { now: () => Date }, 'now').mockReturnValue(NOW);
  return { guard, getUser, signOut, recordActivity };
}

function contextWith(authorization?: string) {
  const request: { headers: Record<string, string>; session?: CurrentSession } = {
    headers: authorization ? { authorization } : {},
  };
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => undefined,
    getClass: () => undefined,
  } as unknown as ExecutionContext;
  return { context, request };
}

async function expectCode(promise: Promise<unknown>, code: string) {
  await expect(promise).rejects.toBeInstanceOf(AppError);
  await promise.catch((error: AppError) => expect(error.code).toBe(code));
}

describe('SessionGuard', () => {
  it('rejects a request without a token as session expired (UC03_M2)', async () => {
    const { guard } = setup();
    await expectCode(guard.canActivate(contextWith().context), 'UC03_M2');
  });

  it('rejects an invalid token as session expired', async () => {
    const { guard } = setup({ tokenValid: false });
    await expectCode(guard.canActivate(contextWith('Bearer bad').context), 'UC03_M2');
  });

  it('takes the userId from the token, never from the request (NFR-05)', async () => {
    const { guard } = setup();
    const { context, request } = contextWith('Bearer good');
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.session).toEqual({ userId: 'user-1', accessToken: 'good', identity });
  });

  it('blocks a suspended account and ends its session (UC02_M2)', async () => {
    const { guard, signOut } = setup({ state: { accountStatus: 'suspended', lastActiveAt: minutesAgo(1) } });
    await expectCode(guard.canActivate(contextWith('Bearer good').context), 'UC02_M2');
    expect(signOut).toHaveBeenCalledWith('good');
  });

  it('expires a session idle for more than 30 minutes and ends it (NFR-04)', async () => {
    const { guard, signOut, recordActivity } = setup({ state: { accountStatus: 'active', lastActiveAt: minutesAgo(31) } });
    await expectCode(guard.canActivate(contextWith('Bearer good').context), 'UC03_M2');
    expect(signOut).toHaveBeenCalledWith('good');
    expect(recordActivity).not.toHaveBeenCalled();
  });

  it('records activity only when the stored value is older than 1 minute', async () => {
    const fresh = setup({ state: { accountStatus: 'active', lastActiveAt: new Date(NOW.getTime() - 30_000) } });
    await fresh.guard.canActivate(contextWith('Bearer good').context);
    expect(fresh.recordActivity).not.toHaveBeenCalled();

    const stale = setup({ state: { accountStatus: 'active', lastActiveAt: minutesAgo(5) } });
    await stale.guard.canActivate(contextWith('Bearer good').context);
    expect(stale.recordActivity).toHaveBeenCalledWith('user-1', NOW);
  });

  it('rejects a signed-in user without a FinWiseMY account unless the route allows it', async () => {
    await expectCode(setup({ state: null }).guard.canActivate(contextWith('Bearer good').context), 'UC03_M2');
    await expect(setup({ state: null, allowWithoutAccount: true }).guard.canActivate(contextWith('Bearer good').context)).resolves.toBe(true);
  });
});

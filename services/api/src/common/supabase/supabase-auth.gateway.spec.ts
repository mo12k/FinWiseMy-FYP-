import { vi } from 'vitest';
import { PASSWORD_RESET_REDIRECT_URL, readRecoveryTime, SupabaseAuthGateway, toFailure } from './supabase-auth.gateway.js';
import type { SupabaseClients } from './supabase-clients.js';

/** A fake JWT with this payload (the signature is not checked here; Supabase checks it in getUser). */
const fakeJwt = (payload: object) => `h.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.sig`;
const recoveryToken = fakeJwt({ amr: [{ method: 'recovery', timestamp: 1_700_000_000 }] });
const passwordToken = fakeJwt({ amr: [{ method: 'password', timestamp: 1_700_000_000 }] });
const user = { id: 'u1', email: 'a@example.com', identities: [{ provider: 'email' }], user_metadata: {} };

describe('SupabaseAuthGateway', () => {
  it('maps Supabase error codes to our failure reasons', () => {
    expect(toFailure({ code: 'invalid_credentials', status: 400 })).toBe('invalid_credentials');
    expect(toFailure({ code: 'user_already_exists', status: 422 })).toBe('email_exists');
    expect(toFailure({ code: 'weak_password', status: 422 })).toBe('weak_password');
    expect(toFailure({ code: 'otp_expired', status: 403 })).toBe('invalid_or_expired_link');
    expect(toFailure({ code: 'refresh_token_already_used', status: 400 })).toBe('invalid_session');
    expect(toFailure({ code: 'over_email_send_rate_limit', status: 429 })).toBe('rate_limited');
    expect(toFailure({ code: undefined, status: 500 })).toBe('unavailable');
  });

  it('uses a fresh client per sign-in and returns tokens without any password', async () => {
    const signInWithPassword = vi.fn(async () => ({
      data: {
        user: { id: 'u1', email: 'a@example.com', identities: [{ provider: 'email' }], user_metadata: {} },
        session: { access_token: 'at', refresh_token: 'rt', expires_at: 123 },
      },
      error: null,
    }));
    const newSignInClient = vi.fn(() => ({ auth: { signInWithPassword } }));
    const gateway = new SupabaseAuthGateway({ newSignInClient } as unknown as SupabaseClients);

    const result = await gateway.signInWithPassword('a@example.com', 'Secret#123');

    expect(result).toEqual({
      ok: true,
      value: {
        identity: { userId: 'u1', email: 'a@example.com', providers: ['email'], googleName: undefined },
        session: { accessToken: 'at', refreshToken: 'rt', expiresAt: 123 },
      },
    });
    expect(JSON.stringify(result)).not.toContain('Secret#123');
    expect(newSignInClient).toHaveBeenCalledTimes(1);
  });

  it('reports sign-up without a session as unavailable (email confirmation still ON)', async () => {
    const signUp = vi.fn(async () => ({ data: { user: { id: 'u1' }, session: null }, error: null }));
    const gateway = new SupabaseAuthGateway({ newSignInClient: () => ({ auth: { signUp } }) } as unknown as SupabaseClients);
    await expect(gateway.signUp('a@example.com', 'Secret#123')).resolves.toEqual({ ok: false, reason: 'unavailable' });
  });

  describe('password reset by link (UC-02 A6)', () => {
    it('asks Supabase to send the default reset email that opens the app deep link', async () => {
      const resetPasswordForEmail = vi.fn(async () => ({ data: {}, error: null }));
      const gateway = new SupabaseAuthGateway({
        newSignInClient: () => ({ auth: { resetPasswordForEmail } }),
      } as unknown as SupabaseClients);

      await expect(gateway.sendPasswordResetEmail('a@example.com')).resolves.toEqual({ ok: true, value: undefined });
      expect(resetPasswordForEmail).toHaveBeenCalledWith('a@example.com', { redirectTo: 'finwisemy://reset-password' });
      expect(PASSWORD_RESET_REDIRECT_URL).toBe('finwisemy://reset-password');
    });

    it('reads the reset-link time only from a recovery sign-in', () => {
      expect(readRecoveryTime(recoveryToken)).toBe(1_700_000_000);
      expect(readRecoveryTime(passwordToken)).toBeNull();
      expect(readRecoveryTime('not-a-jwt')).toBeNull();
    });

    const gatewayWith = (getUser: () => Promise<unknown>) =>
      new SupabaseAuthGateway({ admin: { auth: { getUser } } } as unknown as SupabaseClients);

    it('accepts a live recovery token', async () => {
      const gateway = gatewayWith(async () => ({ data: { user }, error: null }));
      await expect(gateway.checkRecoveryToken(recoveryToken)).resolves.toEqual({
        ok: true,
        value: {
          identity: { userId: 'u1', email: 'a@example.com', providers: ['email'], googleName: undefined },
          recoveredAt: 1_700_000_000,
        },
      });
    });

    it('refuses a normal sign-in token, so it cannot reset a password without the link', async () => {
      const gateway = gatewayWith(async () => ({ data: { user }, error: null }));
      await expect(gateway.checkRecoveryToken(passwordToken)).resolves.toEqual({ ok: false, reason: 'invalid_or_expired_link' });
    });

    it('refuses a token whose session has ended (already used) or is invalid', async () => {
      const gateway = gatewayWith(async () => ({
        data: { user: null },
        error: { code: 'session_not_found', status: 403 },
      }));
      await expect(gateway.checkRecoveryToken(recoveryToken)).resolves.toEqual({ ok: false, reason: 'invalid_or_expired_link' });
    });
  });
});

import { Injectable } from '@nestjs/common';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import { SupabaseClients } from './supabase-clients.js';

/** Why a Supabase Auth call failed, in our own words (services turn these into M-codes). */
export type AuthFailure =
  | 'invalid_credentials'
  | 'email_exists'
  | 'weak_password'
  | 'invalid_or_expired_link'
  | 'invalid_session'
  | 'rate_limited'
  | 'unavailable';

export type AuthResult<T> = { ok: true; value: T } | { ok: false; reason: AuthFailure };

/** Session tokens handed to the app. Never contains a password. */
export type SessionTokens = { accessToken: string; refreshToken: string; expiresAt: number };
export type AuthIdentity = { userId: string; email: string; providers: string[]; googleName?: string };
export type SignedIn = { identity: AuthIdentity; session: SessionTokens };
/** A valid recovery token: whose it is, and when the reset link was opened (Unix seconds). */
export type RecoveryCheck = { identity: AuthIdentity; recoveredAt: number };

/**
 * Where Supabase sends the user after it has checked a reset link (UC-02 A6). The app opens its Reset Password screen
 * from this deep link. It must be listed in Supabase → Authentication → URL Configuration → Redirect URLs.
 */
export const PASSWORD_RESET_REDIRECT_URL = 'finwisemy://reset-password';

const ok = <T>(value: T): AuthResult<T> => ({ ok: true, value });
const fail = <T>(reason: AuthFailure): AuthResult<T> => ({ ok: false, reason });

/** Maps a Supabase AuthError code to our failure reason. */
export function toFailure(error: Pick<AuthError, 'code' | 'status'>): AuthFailure {
  switch (error.code) {
    case 'invalid_credentials':
    case 'user_not_found':
      return 'invalid_credentials';
    case 'email_exists':
    case 'user_already_exists':
    case 'identity_already_exists':
      return 'email_exists';
    case 'weak_password':
      return 'weak_password';
    case 'otp_expired':
    case 'flow_state_expired':
    case 'flow_state_not_found':
      return 'invalid_or_expired_link';
    case 'bad_jwt':
    case 'session_not_found':
    case 'session_expired':
    case 'refresh_token_not_found':
    case 'refresh_token_already_used':
      return 'invalid_session';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'rate_limited';
    default:
      return error.status === 400 || error.status === 401 || error.status === 403
        ? 'invalid_credentials'
        : 'unavailable';
  }
}

export function toIdentity(user: User): AuthIdentity {
  const providers = (user.identities ?? []).map(identity => identity.provider);
  const googleName = (user.user_metadata?.full_name ?? user.user_metadata?.name) as string | undefined;
  return { userId: user.id, email: user.email ?? '', providers, googleName };
}

/**
 * When the session in this access token was started by a reset link (the JWT's `amr` entry with method "recovery"),
 * or null if it was not. Only call it on a token that Supabase has already verified.
 */
export function readRecoveryTime(accessToken: string): number | null {
  try {
    const payload = JSON.parse(Buffer.from(accessToken.split('.')[1] ?? '', 'base64url').toString('utf8')) as {
      amr?: { method?: string; timestamp?: number }[];
    };
    const recovery = payload.amr?.find(entry => entry.method === 'recovery');
    return typeof recovery?.timestamp === 'number' ? recovery.timestamp : null;
  } catch {
    return null;
  }
}

export function toTokens(session: Session): SessionTokens {
  return { accessToken: session.access_token, refreshToken: session.refresh_token, expiresAt: session.expires_at ?? 0 };
}

/**
 * SupabaseAuthGateway: the ONLY class that talks to Supabase Auth.
 * Services call it; it never contains business rules. Tests replace it with a fake.
 */
@Injectable()
export class SupabaseAuthGateway {
  constructor(private readonly clients: SupabaseClients) {}

  async signUp(email: string, password: string): Promise<AuthResult<SignedIn>> {
    const { data, error } = await this.clients.newSignInClient().auth.signUp({ email, password });
    if (error) return fail(toFailure(error));
    if (!data.user || !data.session) return fail('unavailable'); // happens if "Confirm email" is still ON
    return ok({ identity: toIdentity(data.user), session: toTokens(data.session) });
  }

  async signInWithPassword(email: string, password: string): Promise<AuthResult<SignedIn>> {
    const { data, error } = await this.clients.newSignInClient().auth.signInWithPassword({ email, password });
    if (error) return fail(toFailure(error));
    return ok({ identity: toIdentity(data.user), session: toTokens(data.session) });
  }

  async signInWithGoogleIdToken(idToken: string): Promise<AuthResult<SignedIn>> {
    const { data, error } = await this.clients.newSignInClient().auth.signInWithIdToken({ provider: 'google', token: idToken });
    if (error) return fail(toFailure(error));
    return ok({ identity: toIdentity(data.user), session: toTokens(data.session) });
  }

  async refreshSession(refreshToken: string): Promise<AuthResult<SignedIn>> {
    const { data, error } = await this.clients.newSignInClient().auth.refreshSession({ refresh_token: refreshToken });
    if (error) return fail(toFailure(error));
    if (!data.user || !data.session) return fail('invalid_session');
    return ok({ identity: toIdentity(data.user), session: toTokens(data.session) });
  }

  /** Who owns this access token? Used by SessionGuard on every signed-in request. */
  async getUser(accessToken: string): Promise<AuthResult<AuthIdentity>> {
    const { data, error } = await this.clients.admin.auth.getUser(accessToken);
    if (error || !data.user) return fail('invalid_session');
    return ok(toIdentity(data.user));
  }

  /**
   * Sends Supabase's default Reset Password email. Supabase checks the link (single use, Email OTP Expiration = 900 s)
   * and then opens PASSWORD_RESET_REDIRECT_URL on the phone with the recovery token.
   */
  async sendPasswordResetEmail(email: string): Promise<AuthResult<void>> {
    const { error } = await this.clients
      .newSignInClient()
      .auth.resetPasswordForEmail(email, { redirectTo: PASSWORD_RESET_REDIRECT_URL });
    if (error) return fail(toFailure(error));
    return ok(undefined);
  }

  /**
   * Checks the recovery token the app got from the reset link. It must be a live session (ended sessions are refused,
   * so a token used once cannot be used again) that was started by a reset link. Any failure → invalid_or_expired_link.
   */
  async checkRecoveryToken(accessToken: string): Promise<AuthResult<RecoveryCheck>> {
    const { data, error } = await this.clients.admin.auth.getUser(accessToken);
    if (error || !data.user) return fail('invalid_or_expired_link');
    const recoveredAt = readRecoveryTime(accessToken); // safe to decode: getUser above has verified the token
    if (recoveredAt === null) return fail('invalid_or_expired_link');
    return ok({ identity: toIdentity(data.user), recoveredAt });
  }

  async updatePassword(userId: string, newPassword: string): Promise<AuthResult<void>> {
    const { error } = await this.clients.admin.auth.admin.updateUserById(userId, { password: newPassword });
    if (error) return fail(toFailure(error));
    return ok(undefined);
  }

  /** Used only to undo a half-created registration (UC-01). */
  async deleteUser(userId: string): Promise<AuthResult<void>> {
    const { error } = await this.clients.admin.auth.admin.deleteUser(userId);
    if (error) return fail(toFailure(error));
    return ok(undefined);
  }

  /** Ends the one session that owns this access token. */
  async signOut(accessToken: string): Promise<AuthResult<void>> {
    const { error } = await this.clients.admin.auth.admin.signOut(accessToken, 'local');
    if (error) return fail(toFailure(error));
    return ok(undefined);
  }
}

import { CanActivate, ExecutionContext, HttpStatus, Inject, Injectable, SetMetadata, createParamDecorator } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AppConfig } from '../config/app-config.js';
import { AppError } from '../errors/app-error.js';
import { isIdleExpired, shouldRecordActivity } from '../session/idle-policy.js';
import { AuthIdentity, SupabaseAuthGateway } from '../supabase/supabase-auth.gateway.js';

/** Message codes used by the guard (wording lives in the app's messages file). */
export const SessionCode = {
  /** UC-03 M2 "Your session has expired. Please log in again." */
  Expired: 'UC03_M2',
  /** UC-02 M2 "Your account has been suspended. Please contact support." */
  Suspended: 'UC02_M2',
} as const;

/** What the guard needs to know about the signed-in user. Implemented by UserModel (A4). */
export type SessionUserState = { accountStatus: 'active' | 'suspended'; lastActiveAt: Date | null };
export interface SessionUserStore {
  findSessionState(userId: string): Promise<SessionUserState | null>;
  recordActivity(userId: string, at: Date): Promise<void>;
}
export const SESSION_USER_STORE = Symbol('SESSION_USER_STORE');

/** Attached to the request after the guard passes. The userId always comes from the token (NFR-05). */
export type CurrentSession = { userId: string; accessToken: string; identity: AuthIdentity };
type RequestWithSession = Request & { session?: CurrentSession };

/** Routes for a signed-in Google user who has not finished creating the FinWiseMY account (UC-02 A2). */
export const ALLOW_WITHOUT_ACCOUNT = 'allowWithoutAccount';
export const AllowWithoutAccount = () => SetMetadata(ALLOW_WITHOUT_ACCOUNT, true);

/** Controller parameter: `@Session() session: CurrentSession`. */
export const Session = createParamDecorator((_data: unknown, context: ExecutionContext): CurrentSession => {
  const session = context.switchToHttp().getRequest<RequestWithSession>().session;
  if (!session) throw new AppError(SessionCode.Expired, HttpStatus.UNAUTHORIZED);
  return session;
});

/**
 * SessionGuard runs before every signed-in route:
 * 1. checks the access token with Supabase Auth (who is this?)
 * 2. blocks suspended accounts
 * 3. enforces the 30-minute idle timeout in our backend (NFR-04)
 * 4. records activity, at most once per minute
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly auth: SupabaseAuthGateway,
    @Inject(SESSION_USER_STORE) private readonly users: SessionUserStore,
    private readonly config: AppConfig,
    private readonly reflector: Reflector,
  ) {}

  /** Current time (tests control it with fake timers). */
  protected now(): Date {
    return new Date();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithSession>();
    const accessToken = SessionGuard.bearerToken(request);
    if (!accessToken) throw new AppError(SessionCode.Expired, HttpStatus.UNAUTHORIZED);

    const identity = await this.auth.getUser(accessToken);
    if (!identity.ok) throw new AppError(SessionCode.Expired, HttpStatus.UNAUTHORIZED);
    const userId = identity.value.userId;

    const state = await this.users.findSessionState(userId);
    if (!state) {
      const allowed = this.reflector.getAllAndOverride<boolean>(ALLOW_WITHOUT_ACCOUNT, [context.getHandler(), context.getClass()]);
      if (!allowed) throw new AppError(SessionCode.Expired, HttpStatus.UNAUTHORIZED);
      request.session = { userId, accessToken, identity: identity.value };
      return true;
    }

    if (state.accountStatus === 'suspended') {
      await this.auth.signOut(accessToken);
      throw new AppError(SessionCode.Suspended, HttpStatus.FORBIDDEN);
    }

    const now = this.now();
    if (isIdleExpired(state.lastActiveAt, now, this.config.sessionIdleMinutes)) {
      await this.auth.signOut(accessToken);
      throw new AppError(SessionCode.Expired, HttpStatus.UNAUTHORIZED);
    }
    if (shouldRecordActivity(state.lastActiveAt, now)) await this.users.recordActivity(userId, now);

    request.session = { userId, accessToken, identity: identity.value };
    return true;
  }

  static bearerToken(request: Request): string | null {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) return null;
    const token = header.slice('Bearer '.length).trim();
    return token.length > 0 ? token : null;
  }
}

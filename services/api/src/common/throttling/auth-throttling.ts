import { Injectable } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModuleOptions } from '@nestjs/throttler';
import { AppConfig } from '../config/app-config.js';

const WINDOW_MS = 15 * 60_000;

/** The email in the body, lower-cased; requests without one are skipped by the email limit. */
export function emailTracker(req: Record<string, any>): string {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  return `email:${email}`;
}

export function hasEmail(req: Record<string, any>): boolean {
  return typeof req.body?.email === 'string' && req.body.email.trim().length > 0;
}

/**
 * NFR-03 / UC-02 C1: every Supabase call comes from this backend's single address, so
 * Supabase's own per-IP limit would treat all users as one. We therefore limit login and
 * forgot-password attempts ourselves: per caller IP and per email, in a 15-minute window.
 */
export function authThrottlerOptions(config: AppConfig): ThrottlerModuleOptions {
  return {
    throttlers: [
      { name: 'ip', ttl: WINDOW_MS, limit: config.authLimitPerIp },
      {
        name: 'email',
        ttl: WINDOW_MS,
        limit: config.authLimitPerEmail,
        getTracker: emailTracker,
        skipIf: context => !hasEmail(context.switchToHttp().getRequest()),
      },
    ],
  };
}

/** Put `@UseGuards(AuthThrottlerGuard)` on the login and forgot-password routes only. */
@Injectable()
export class AuthThrottlerGuard extends ThrottlerGuard {}

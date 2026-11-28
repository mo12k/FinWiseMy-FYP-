import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';

/**
 * Settings read from services/api/.env (see .env.example).
 * Supabase values are checked only when first used, so /api/health and the tests
 * still run before the .env file exists.
 */
const supabaseSchema = z.object({
  SUPABASE_URL: z.url(),
  /** Publishable key (sb_publishable_...). Low privilege; used for sign-in calls. */
  SUPABASE_PUBLISHABLE_KEY: z.string().startsWith('sb_publishable_'),
  /** Secret key (sb_secret_...). Full access; backend only, never in the mobile app. */
  SUPABASE_SECRET_KEY: z.string().startsWith('sb_secret_'),
});

const generalSchema = z.object({
  PUBLIC_API_URL: z.url().default('http://localhost:3001/api'),
  /** NFR-04 idle timeout. 30 by default; set 1 only for the phone test checklist. */
  SESSION_IDLE_MINUTES: z.coerce.number().int().positive().default(30),
  /** Login / forgot-password limits (per IP and per email) in a 15-minute window. */
  AUTH_LIMIT_PER_IP: z.coerce.number().int().positive().default(20),
  AUTH_LIMIT_PER_EMAIL: z.coerce.number().int().positive().default(5),
});

export type SupabaseSettings = { url: string; publishableKey: string; secretKey: string };

@Injectable()
export class AppConfig {
  private readonly general: z.infer<typeof generalSchema>;

  constructor(private readonly config: ConfigService) {
    this.general = generalSchema.parse({
      PUBLIC_API_URL: config.get<string>('PUBLIC_API_URL'),
      SESSION_IDLE_MINUTES: config.get<string>('SESSION_IDLE_MINUTES'),
      AUTH_LIMIT_PER_IP: config.get<string>('AUTH_LIMIT_PER_IP'),
      AUTH_LIMIT_PER_EMAIL: config.get<string>('AUTH_LIMIT_PER_EMAIL'),
    });
  }

  get publicApiUrl(): string {
    return this.general.PUBLIC_API_URL;
  }

  get sessionIdleMinutes(): number {
    return this.general.SESSION_IDLE_MINUTES;
  }

  get authLimitPerIp(): number {
    return this.general.AUTH_LIMIT_PER_IP;
  }

  get authLimitPerEmail(): number {
    return this.general.AUTH_LIMIT_PER_EMAIL;
  }

  /** Throws a clear (secret-free) message if a Supabase value is missing. */
  supabase(): SupabaseSettings {
    const parsed = supabaseSchema.safeParse({
      SUPABASE_URL: this.config.get<string>('SUPABASE_URL'),
      SUPABASE_PUBLISHABLE_KEY: this.config.get<string>('SUPABASE_PUBLISHABLE_KEY'),
      SUPABASE_SECRET_KEY: this.config.get<string>('SUPABASE_SECRET_KEY'),
    });
    if (!parsed.success) {
      const missing = parsed.error.issues.map(issue => issue.path.join('.')).join(', ');
      throw new Error(`Supabase is not configured. Check services/api/.env for: ${missing}`);
    }
    return {
      url: parsed.data.SUPABASE_URL,
      publishableKey: parsed.data.SUPABASE_PUBLISHABLE_KEY,
      secretKey: parsed.data.SUPABASE_SECRET_KEY,
    };
  }
}

import type { ConfigService } from '@nestjs/config';
import { AppConfig } from './app-config.js';

const configWith = (values: Record<string, string | undefined>) =>
  new AppConfig({ get: (key: string) => values[key] } as unknown as ConfigService);

describe('AppConfig', () => {
  it('uses the defaults when optional values are missing', () => {
    const config = configWith({});
    expect(config.sessionIdleMinutes).toBe(30);
    expect(config.authLimitPerEmail).toBe(5);
    expect(config.publicApiUrl).toBe('http://localhost:3001/api');
  });

  it('accepts the new publishable and secret keys', () => {
    const config = configWith({
      SUPABASE_URL: 'https://abc.supabase.co',
      SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
      SUPABASE_SECRET_KEY: 'sb_secret_test',
    });
    expect(config.supabase()).toEqual({ url: 'https://abc.supabase.co', publishableKey: 'sb_publishable_test', secretKey: 'sb_secret_test' });
  });

  it('refuses legacy JWT keys and never puts a key value in the error', () => {
    const config = configWith({
      SUPABASE_URL: 'https://abc.supabase.co',
      SUPABASE_PUBLISHABLE_KEY: 'eyJhbGciOiJIUzI1NiJ9.legacy-anon',
      SUPABASE_SECRET_KEY: 'eyJhbGciOiJIUzI1NiJ9.legacy-service-role',
    });
    expect(() => config.supabase()).toThrow(/SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY/);
    expect(() => config.supabase()).not.toThrow(/legacy/);
  });
});

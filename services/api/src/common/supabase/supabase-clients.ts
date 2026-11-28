import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppConfig } from '../config/app-config.js';

const serverOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

/**
 * Creates Supabase clients for the backend only. The mobile app never gets these keys.
 *
 * - `admin` uses the SECRET key: database access for Models and Auth admin calls.
 * - `newSignInClient()` uses the PUBLISHABLE key and gives a fresh client per sign-in call, so one user's session is
 *   never kept in memory and reused for another user's request.
 */
@Injectable()
export class SupabaseClients {
  private adminClient?: SupabaseClient;

  constructor(private readonly config: AppConfig) {}

  get admin(): SupabaseClient {
    if (!this.adminClient) {
      const { url, secretKey } = this.config.supabase();
      this.adminClient = createClient(url, secretKey, serverOptions);
    }
    return this.adminClient;
  }

  newSignInClient(): SupabaseClient {
    const { url, publishableKey } = this.config.supabase();
    return createClient(url, publishableKey, serverOptions);
  }
}

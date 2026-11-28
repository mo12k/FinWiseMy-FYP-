import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppConfig } from './config/app-config.js';
import { SupabaseAuthGateway } from './supabase/supabase-auth.gateway.js';
import { SupabaseClients } from './supabase/supabase-clients.js';
import { authThrottlerOptions } from './throttling/auth-throttling.js';

/** Reads services/api/.env and provides AppConfig. */
@Module({
  imports: [ConfigModule.forRoot({ envFilePath: '.env' })],
  providers: [AppConfig],
  exports: [AppConfig],
})
export class AppConfigModule {}

/** Shared infrastructure: config, Supabase clients, the Supabase Auth gateway and throttling. */
@Global()
@Module({
  imports: [
    AppConfigModule,
    ThrottlerModule.forRootAsync({ imports: [AppConfigModule], inject: [AppConfig], useFactory: authThrottlerOptions }),
  ],
  providers: [SupabaseClients, SupabaseAuthGateway],
  exports: [AppConfigModule, ThrottlerModule, SupabaseClients, SupabaseAuthGateway],
})
export class CommonModule {}

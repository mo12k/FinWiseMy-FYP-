import { Body, Controller, HttpCode, HttpStatus, INestApplication, Post, UseGuards } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { vi } from 'vitest';
import { configureApp } from '../../app.setup.js';
import type { AppConfig } from '../config/app-config.js';
import { AppError } from '../errors/app-error.js';
import { AuthThrottlerGuard, authThrottlerOptions, emailTracker } from './auth-throttling.js';

const EMAIL_LIMIT = 3;
const REGISTERED = 'ali@example.com';
const UNREGISTERED = 'nobody@example.com';
const loginHandler = vi.fn();

/** Stand-in for the real login route: wrong password and unknown email give the same answer (UC-02 M1). */
@Controller('test')
class FakeLoginController {
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthThrottlerGuard)
  login(@Body() body: { email: string }) {
    loginHandler(body.email);
    throw new AppError('UC02_M1', HttpStatus.UNAUTHORIZED);
  }
}

async function createApp(): Promise<INestApplication> {
  const config = { authLimitPerIp: 100, authLimitPerEmail: EMAIL_LIMIT } as AppConfig;
  const moduleRef = await Test.createTestingModule({
    imports: [ThrottlerModule.forRoot(authThrottlerOptions(config))],
    controllers: [FakeLoginController],
  }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

async function attempts(app: INestApplication, email: string, count: number) {
  const results: Array<{ status: number; body: unknown }> = [];
  for (let i = 0; i < count; i++) {
    const response = await request(app.getHttpServer()).post('/api/test/login').send({ email, password: 'Wrong#123' });
    results.push({ status: response.status, body: response.body });
  }
  return results;
}

describe('login throttling (NFR-03)', () => {
  let app: INestApplication;
  beforeEach(async () => {
    loginHandler.mockClear();
    app = await createApp();
  });
  afterEach(async () => app.close());

  it('limits a registered and an unregistered email in exactly the same way', async () => {
    const registered = await attempts(app, REGISTERED, EMAIL_LIMIT + 1);
    const unregistered = await attempts(app, UNREGISTERED, EMAIL_LIMIT + 1);

    expect(unregistered).toEqual(registered);
    expect(registered.slice(0, EMAIL_LIMIT)).toEqual(Array(EMAIL_LIMIT).fill({ status: 401, body: { code: 'UC02_M1' } }));
    expect(registered[EMAIL_LIMIT]).toEqual({ status: 429, body: { code: 'COMMON_TOO_MANY_REQUESTS' } });
  });

  it('blocks before the login logic runs, so it never looks the email up', async () => {
    await attempts(app, UNREGISTERED, EMAIL_LIMIT + 2);
    expect(loginHandler).toHaveBeenCalledTimes(EMAIL_LIMIT);
  });

  it('counts the same email in any letter case as one email', async () => {
    await attempts(app, 'Ali@Example.com', EMAIL_LIMIT);
    const [next] = await attempts(app, 'ali@example.com ', 1);
    expect(next.status).toBe(429);
  });

  it('uses only the typed email as the key, never account data', () => {
    expect(emailTracker({ body: { email: ' Ali@Example.com ' } })).toBe('email:ali@example.com');
  });
});

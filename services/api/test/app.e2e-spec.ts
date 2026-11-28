import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  it('/api/health (GET)', () => {
    return request(app.getHttpServer()).get('/api/health').expect(200).expect({
      service: 'FinWiseMY API',
      status: 'ok',
      mode: 'integration-boundary',
      persistence: 'not-configured',
      financialSettlement: false,
    });
  });

  it('unknown route returns a message code, not a stack trace', () => {
    return request(app.getHttpServer()).get('/api/nope').expect(404).expect({ code: 'COMMON_INVALID_REQUEST' });
  });

  afterEach(async () => {
    await app.close();
  });
});

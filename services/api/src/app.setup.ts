import type { INestApplication } from '@nestjs/common';
import { AppExceptionFilter } from './common/errors/app-exception.filter.js';
import { createValidationPipe } from './common/validation/validation.pipe.js';

/** Shared by main.ts and the e2e tests, so tests run the app exactly as it is deployed. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new AppExceptionFilter());
}

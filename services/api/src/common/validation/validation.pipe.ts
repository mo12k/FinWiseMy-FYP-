import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { StandardSchemaV1 } from '@standard-schema/spec';
import { AppError, CommonCode } from '../errors/app-error.js';

/** A message code such as `UC01_M2` or `COMMON_NETWORK`. */
const MESSAGE_CODE = /^(UC\d{2}_M\d+|COMMON_[A-Z_]+)$/;

/**
 * Server-side validation (NFR-06).
 * Zod schemas put the M-code in each rule's message, e.g. `z.email({ message: 'UC01_M2' })`.
 * The first failing rule decides the code sent to the app.
 */
export function codeFromIssues(issues: readonly StandardSchemaV1.Issue[]): string {
  const code = issues.map(issue => issue.message).find(message => MESSAGE_CODE.test(message));
  return code ?? CommonCode.InvalidRequest;
}

export function createValidationPipe(): StandardSchemaValidationPipe {
  return new StandardSchemaValidationPipe({
    exceptionFactory: issues => new AppError(codeFromIssues(issues)),
  });
}

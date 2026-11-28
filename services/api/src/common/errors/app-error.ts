import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Every error the API sends is `{ "code": "<message code>" }`.
 * The app turns the code into the exact report wording (apps/mobile/src/constants/messages.ts).
 * The API never sends sentences, passwords, PINs or hashes.
 */
export type MessageCode = string;

/** Fallback codes that are not tied to one use case. */
export const CommonCode = {
  /** Request body/params did not match the schema and no M-code applied. */
  InvalidRequest: 'COMMON_INVALID_REQUEST',
  /** Unexpected server problem (details are never sent to the app). */
  ServerError: 'COMMON_SERVER_ERROR',
  /** Too many attempts (rate limit). */
  TooManyRequests: 'COMMON_TOO_MANY_REQUESTS',
} as const;

export class AppError extends HttpException {
  constructor(
    readonly code: MessageCode,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
  ) {
    super({ code }, status);
  }
}

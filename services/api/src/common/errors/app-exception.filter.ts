import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { AppError, CommonCode } from './app-error.js';

/**
 * Turns every error into `{ code }`.
 * Logs only the error type and code, never the request body (NFR-01: no passwords or PINs in logs).
 */
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('AppExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { status, code } = AppExceptionFilter.toCode(exception);
    if (status >= 500) {
      this.logger.error(`${code} (${exception instanceof Error ? exception.name : 'unknown error'})`);
    }
    response.status(status).json({ code });
  }

  static toCode(exception: unknown): { status: number; code: string } {
    if (exception instanceof AppError) return { status: exception.getStatus(), code: exception.code };
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      if (status === HttpStatus.TOO_MANY_REQUESTS) return { status, code: CommonCode.TooManyRequests };
      if (status >= 500) return { status, code: CommonCode.ServerError };
      return { status, code: CommonCode.InvalidRequest };
    }
    return { status: HttpStatus.INTERNAL_SERVER_ERROR, code: CommonCode.ServerError };
  }
}

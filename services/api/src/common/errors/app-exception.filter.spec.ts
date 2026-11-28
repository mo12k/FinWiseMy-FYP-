import { HttpStatus, NotFoundException } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { AppError } from './app-error.js';
import { AppExceptionFilter } from './app-exception.filter.js';

describe('AppExceptionFilter', () => {
  it('sends the M-code of an AppError with its status', () => {
    expect(AppExceptionFilter.toCode(new AppError('UC01_M7', HttpStatus.CONFLICT))).toEqual({ status: 409, code: 'UC01_M7' });
  });

  it('maps rate limiting to COMMON_TOO_MANY_REQUESTS', () => {
    expect(AppExceptionFilter.toCode(new ThrottlerException())).toEqual({ status: 429, code: 'COMMON_TOO_MANY_REQUESTS' });
  });

  it('never leaks details of other errors', () => {
    expect(AppExceptionFilter.toCode(new NotFoundException('secret detail'))).toEqual({ status: 404, code: 'COMMON_INVALID_REQUEST' });
    expect(AppExceptionFilter.toCode(new Error('password=Hunter2!'))).toEqual({ status: 500, code: 'COMMON_SERVER_ERROR' });
  });
});

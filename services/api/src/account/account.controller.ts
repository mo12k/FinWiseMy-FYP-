import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthenticationService, type RegisterResult } from './authentication.service.js';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';

/** AccountController: checks the input, then makes one call to a Service. No rules here. */
@Controller('accounts')
export class AccountController {
  constructor(private readonly authentication: AuthenticationService) {}

  /** UC-01 Register Account (FR-01). */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body({ schema: registerSchema }) dto: RegisterDto): Promise<RegisterResult> {
    return this.authentication.registerAccount(dto);
  }
}

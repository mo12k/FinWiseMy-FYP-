import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { AppError, CommonCode } from '../common/errors/app-error.js';
import { ApiCode } from '../common/errors/message-codes.js';
import { SupabaseAuthGateway, type AuthFailure, type SessionTokens } from '../common/supabase/supabase-auth.gateway.js';
import type { RegisterDto } from './dto/register.dto.js';
import { toMalaysianE164 } from './phone.js';
import { UserModel } from './user.model.js';

const { UC01 } = ApiCode;

export type RegisterResult = {
  user: { userId: string; email: string; displayName: string };
  session: SessionTokens;
};

const serverError = () => new AppError(CommonCode.ServerError, HttpStatus.INTERNAL_SERVER_ERROR);

/** AuthenticationService: all account sign-up / sign-in rules. Only UC-01 is built so far. */
@Injectable()
export class AuthenticationService {
  private readonly logger = new Logger(AuthenticationService.name);

  constructor(
    private readonly users: UserModel,
    private readonly auth: SupabaseAuthGateway,
  ) {}

  /** UC-01 Register Account (FR-01). Creates the Supabase Auth user and the `users` row, or neither. */
  async registerAccount(dto: RegisterDto): Promise<RegisterResult> {
    const email = dto.email.trim().toLowerCase();
    const displayName = dto.displayName.trim();
    const phoneE164 = toMalaysianE164(dto.phone);
    if (!phoneE164) throw new AppError(UC01.InvalidPhone);

    if (await this.users.findByEmail(email)) throw new AppError(UC01.EmailTaken);
    if (await this.users.findByPhone(phoneE164)) throw new AppError(UC01.PhoneTaken);

    const signedUp = await this.auth.signUp(email, dto.password);
    if (!signedUp.ok) throw this.signUpError(signedUp.reason);
    const { identity, session } = signedUp.value;

    const created = await this.users.create({
      userId: identity.userId,
      email,
      displayName,
      phoneE164,
    });
    if (!created.ok) {
      await this.removeAuthUser(identity.userId); // no half-created account
      if (created.reason === 'email_taken') throw new AppError(UC01.EmailTaken);
      if (created.reason === 'phone_taken') throw new AppError(UC01.PhoneTaken);
      throw serverError();
    }

    return { user: { userId: identity.userId, email, displayName }, session };
  }

  private signUpError(reason: AuthFailure): AppError {
    switch (reason) {
      case 'email_exists':
        return new AppError(UC01.EmailTaken);
      case 'weak_password':
        return new AppError(UC01.WeakPassword);
      case 'rate_limited':
        return new AppError(CommonCode.TooManyRequests, HttpStatus.TOO_MANY_REQUESTS);
      default:
        return serverError();
    }
  }

  /** Best effort. A failed clean-up must not hide the original error; it is logged without any personal data. */
  private async removeAuthUser(userId: string): Promise<void> {
    try {
      const result = await this.auth.deleteUser(userId);
      if (!result.ok) this.logger.error(`Clean-up of auth user failed (${result.reason})`);
    } catch {
      this.logger.error('Clean-up of auth user failed');
    }
  }
}

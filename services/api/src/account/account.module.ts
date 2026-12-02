import { Module } from '@nestjs/common';
import { AccountController } from './account.controller.js';
import { AuthenticationService } from './authentication.service.js';
import { UserModel } from './user.model.js';

/**
 * Account Management (FR-01 to FR-08, UC-01 to UC-07).
 * Slice A4 (part): UC-01 Register. More controllers, services and models are added in later slices.
 *
 * Exports: NOT FINAL. Waiting for confirmation on whether the teammate's module runs in the
 * same NestJS app (it would need WalletPinService and MerchantService).
 */
@Module({
  controllers: [AccountController],
  providers: [AuthenticationService, UserModel],
})
export class AccountModule {}

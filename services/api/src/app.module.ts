import { Module } from '@nestjs/common';
import { AccountModule } from './account/account.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CommonModule } from './common/common.module.js';

@Module({
  imports: [CommonModule, AccountModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      service: 'FinWiseMY API',
      status: 'ok',
      mode: 'integration-boundary',
      persistence: 'not-configured',
      financialSettlement: false,
    } as const;
  }
}

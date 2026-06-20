import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException
} from '@nestjs/common';

export const DATABASE_READINESS = Symbol('DATABASE_READINESS');

export interface DatabaseReadinessProbe {
  check(): Promise<boolean>;
}

@Controller()
export class HealthController {
  constructor(@Inject(DATABASE_READINESS) private readonly database: DatabaseReadinessProbe) {}

  @Get('healthz')
  health(): { status: 'ok' } {
    return { status: 'ok' };
  }

  @Get('readyz')
  async ready(): Promise<{ status: 'ready' }> {
    if (!(await this.database.check())) {
      throw new ServiceUnavailableException({
        error: {
          code: 'not_ready',
          message: 'Critical dependencies are unavailable'
        }
      });
    }

    return { status: 'ready' };
  }
}

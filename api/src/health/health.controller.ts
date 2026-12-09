import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';

/** HU-E2: estado de la API y de la base de datos. Sin token, para que lo consulte el healthcheck. */
@Controller('health')
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  async check() {
    try {
      await this.dataSource.query('SELECT 1');
    } catch {
      throw new ServiceUnavailableException({ status: 'error', api: 'up', database: 'down' });
    }
    return { status: 'ok', api: 'up', database: 'up' };
  }
}

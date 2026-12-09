import { ServiceUnavailableException } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { HealthController } from './health.controller.js';

const controllerWith = (query: () => Promise<unknown>) => new HealthController({ query } as unknown as DataSource);

describe('HealthController', () => {
  it('reporta API y base de datos arriba', async () => {
    const controller = controllerWith(() => Promise.resolve([]));
    await expect(controller.check()).resolves.toEqual({ status: 'ok', api: 'up', database: 'up' });
  });

  it('503 si la base de datos no responde', async () => {
    const controller = controllerWith(() => Promise.reject(new Error('sin conexión')));
    await expect(controller.check()).rejects.toThrow(ServiceUnavailableException);
  });
});

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { LoadService } from './load.service.js';

/** Comando: `npm run load`. Ejecuta la carga inicial y muestra el resumen. */
const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
try {
  const summary = await app.get(LoadService).run();
  console.log(JSON.stringify(summary, null, 2));
} finally {
  await app.close();
}

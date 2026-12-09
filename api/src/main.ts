import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // El enunciado exige aceptar peticiones desde cualquier origen.
  app.enableCors({ origin: true, allowedHeaders: ['Content-Type', 'Authorization', 'X-Jwt-Secret'] });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, stopAtFirstError: true }));
  app.enableShutdownHooks();

  await app.listen(app.get(ConfigService).get<number>('PORT', 3000));
}
await bootstrap();

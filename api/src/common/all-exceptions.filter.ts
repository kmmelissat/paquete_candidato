import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

/**
 * Formato de error uniforme. Para errores inesperados (500) el enunciado pide devolver el mensaje técnico
 * completo, incluido el detalle (HU-02 #10). Se puede apagar con EXPOSE_ERROR_DETAILS=false.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly config: ConfigService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      response.status(exception.getStatus()).json(typeof body === 'string' ? { statusCode: exception.getStatus(), message: body } : body);
      return;
    }

    const error = exception instanceof Error ? exception : new Error(String(exception));
    this.logger.error(error.message, error.stack);

    const expose = this.config.get<boolean>('EXPOSE_ERROR_DETAILS', true);
    const driver = (error as { driverError?: { detail?: string; code?: string } }).driverError;
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: expose ? error.message : 'Error interno del servidor',
      ...(expose && { name: error.name, detail: driver?.detail ?? null, code: driver?.code ?? null, stack: error.stack }),
    });
  }
}

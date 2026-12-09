import { plainToInstance } from 'class-transformer';
import { IsBoolean, IsInt, IsNotEmpty, IsString, Max, Min, validateSync } from 'class-validator';

export class EnvironmentVariables {
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  /** Incluye el mensaje técnico completo en los errores 500 (lo pide el enunciado, HU-02 #10). */
  @IsBoolean()
  EXPOSE_ERROR_DETAILS: boolean = true;

  /** Crea/actualiza las tablas desde las entidades (mecanismo del ORM; sin archivos de migración). */
  @IsBoolean()
  DB_SYNCHRONIZE: boolean = true;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
    exposeDefaultValues: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    const detail = errors.map((e) => Object.values(e.constraints ?? {}).join(', ')).join('; ');
    throw new Error(`Variables de entorno inválidas: ${detail}`);
  }
  return validated;
}

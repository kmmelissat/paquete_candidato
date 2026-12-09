import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

/** Fecha UTC ISO 8601 sin milisegundos: 2026-01-15T14:30:00Z */
export const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const ISO_MESSAGE = 'debe tener formato UTC ISO 8601 (YYYY-MM-DDTHH:mm:ssZ)';

/**
 * Cuerpo de crear/editar producto. Los tres códigos son obligatorios en ambos casos (enunciado, sección 6).
 * `token` viaja en el body (HU-02 #9); lo lee el AuthGuard y no se guarda.
 */
export class ProductBodyDto {
  @IsOptional()
  @IsString()
  token?: string;

  @Matches(/^\d{12}$/, { message: 'upcCode debe ser un número de 12 dígitos' })
  @IsNotEmpty({ message: 'upcCode es obligatorio' })
  upcCode!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  upcDescription?: string;

  @IsString({ message: 'categoryCode debe ser texto' })
  @IsNotEmpty({ message: 'categoryCode es obligatorio' })
  categoryCode!: string;

  @IsString({ message: 'subCategoryCode debe ser texto' })
  @IsNotEmpty({ message: 'subCategoryCode es obligatorio' })
  subCategoryCode!: string;

  @IsOptional()
  @Matches(ISO_UTC, { message: `dateAdded ${ISO_MESSAGE}` })
  dateAdded?: string;

  @IsOptional()
  @Matches(ISO_UTC, { message: `updatedDate ${ISO_MESSAGE}` })
  updatedDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  addedBy?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  modifiedBy?: string;
}

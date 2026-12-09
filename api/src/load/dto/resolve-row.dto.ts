import { IsIn, IsOptional, IsString } from 'class-validator';
import type { RowResolution } from '../entities/rejected-row.entity.js';

export class ResolveRowDto {
  @IsOptional()
  @IsString()
  token?: string;

  @IsIn(['fixed', 'discarded'], { message: 'resolution debe ser "fixed" o "discarded"' })
  resolution!: RowResolution;
}

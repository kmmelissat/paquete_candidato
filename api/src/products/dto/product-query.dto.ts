import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const PRODUCT_SORT_KEYS = ['upcDescription', 'upcCode', 'categoryCode', 'dateAdded', 'updatedDate'] as const;
export type ProductSortKey = (typeof PRODUCT_SORT_KEYS)[number];

/** Búsqueda, filtros, orden y paginación de GET /products. Todo opcional. */
export class ProductQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsString()
  categoryCode?: string;

  @IsOptional()
  @IsString()
  subCategoryCode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3650)
  addedWithinDays?: number;

  @IsOptional()
  @IsIn(PRODUCT_SORT_KEYS)
  sort?: ProductSortKey;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  dir?: 'asc' | 'desc';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100_000)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}

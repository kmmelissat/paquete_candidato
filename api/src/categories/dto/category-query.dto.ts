import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CategoryQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

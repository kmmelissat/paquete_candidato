import { Injectable, NotFoundException, ParseIntPipe, type ArgumentMetadata } from '@nestjs/common';

/** Máximo de la columna `id` (integer de PostgreSQL). */
const MAX_ID = 2_147_483_647;

/** Un id fuera de rango no puede existir: 404 en vez de un error de la base. Lo no numérico sigue siendo 400. */
@Injectable()
export class ProductIdPipe extends ParseIntPipe {
  override async transform(value: string, metadata: ArgumentMetadata): Promise<number> {
    if (/^-?\d+$/.test(value) && Math.abs(Number(value)) > MAX_ID) {
      throw new NotFoundException(`El producto con id ${value} no existe`);
    }
    return (await super.transform(value, metadata)) as number;
  }
}

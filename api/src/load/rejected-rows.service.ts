import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { splitCsvLine } from './csv-rows.js';
import { RejectedRow, type RowResolution } from './entities/rejected-row.entity.js';

export interface PendingRow {
  line: number;
  sourceId: string | null;
  reason: string;
  rawLine: string;
  /** Valores de la fila tal como vienen, para prellenar el formulario de corrección. */
  data: {
    upcDescription: string;
    upcCode: string;
    categoryCode: string;
    subCategoryCode: string;
    dateAdded: string;
    addedBy: string;
  };
}

export function toPendingRow(row: RejectedRow): PendingRow {
  const fields = splitCsvLine(row.rawLine);
  // Las 7 columnas finales son fijas; lo que queda entre el Id y ellas es la descripción (puede traer comas).
  const tail = fields.slice(-7).map((value) => value.trim());
  const [upcCode = '', category = '', subCategory = '', dateAdded = '', , addedBy = ''] = tail;
  return {
    line: row.lineNumber,
    sourceId: row.sourceId,
    reason: row.reason,
    rawLine: row.rawLine,
    data: {
      upcDescription: fields.slice(1, -7).join(',').trim(),
      upcCode,
      categoryCode: category.toUpperCase(),
      subCategoryCode: subCategory.toUpperCase(),
      dateAdded,
      addedBy,
    },
  };
}

@Injectable()
export class RejectedRowsService {
  constructor(@InjectRepository(RejectedRow) private readonly rows: Repository<RejectedRow>) {}

  async findPending(): Promise<PendingRow[]> {
    const rows = await this.rows.find({ where: { resolution: IsNull() }, order: { lineNumber: 'ASC' } });
    return rows.map(toPendingRow);
  }

  async resolve(line: number, resolution: RowResolution): Promise<{ line: number; resolution: RowResolution }> {
    const result = await this.rows.update({ lineNumber: line, resolution: IsNull() }, { resolution });
    if (!result.affected) throw new NotFoundException(`No hay una fila pendiente en la línea ${line}`);
    return { line, resolution };
  }
}

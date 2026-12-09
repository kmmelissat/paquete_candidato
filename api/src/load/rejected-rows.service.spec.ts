import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { RejectedRow } from './entities/rejected-row.entity.js';
import { RejectedRowsService, toPendingRow } from './rejected-rows.service.js';

describe('filas con error', () => {
  it('prellena los datos, incluso con comas en la descripción', () => {
    const row = {
      lineNumber: 5,
      sourceId: '4',
      reason: 'x',
      rawLine: '4,Leche, entera,123,lac,lac-lec,2026-01-15T14:30:00Z,2026-01-15T14:30:00Z,ana,ana',
    } as RejectedRow;
    expect(toPendingRow(row).data).toMatchObject({
      upcDescription: 'Leche, entera',
      upcCode: '123',
      categoryCode: 'LAC',
      subCategoryCode: 'LAC-LEC',
      addedBy: 'ana',
    });
  });

  it('404 si la fila no está pendiente', async () => {
    const repository = { update: () => Promise.resolve({ affected: 0 }) } as unknown as Repository<RejectedRow>;
    await expect(new RejectedRowsService(repository).resolve(9, 'discarded')).rejects.toThrow(NotFoundException);
  });
});

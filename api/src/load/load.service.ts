import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { DataSource, EntityManager } from 'typeorm';
import { Category } from '../categories/entities/category.entity.js';
import { SubCategory } from '../categories/entities/subcategory.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { User } from '../users/entities/user.entity.js';
import { parseCsv } from './csv-rows.js';
import { ImportedRow } from './entities/imported-row.entity.js';
import { RejectedRow } from './entities/rejected-row.entity.js';
import { planLoad } from './load-planner.js';
import { rowHash } from './row-hash.js';

export const SEED_USERS: Pick<User, 'username' | 'password' | 'role'>[] = [
  { username: 'admin@prueba.local', password: 'Admin123!', role: 'admin' },
  { username: 'manager@prueba.local', password: 'Manager123!', role: 'manager' },
];

export interface LoadSummary {
  file: string;
  rowsInFile: number;
  /** Registros que entraron (o ya estaban) en el catálogo, con su efecto en esta ejecución. */
  categories: { inserted: number; total: number };
  subCategories: { inserted: number; total: number };
  products: { inserted: number; total: number };
  users: { total: number };
  /** Filas que no entraron al catálogo y quedaron en la tabla rejected_rows. */
  rejectedRows: { total: number; details: { line: number; id: string | null; reason: string }[] };
  duplicatesSkipped: number;
  normalizations: { line: number; id: number; change: string }[];
}

@Injectable()
export class LoadService {
  private readonly logger = new Logger(LoadService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
  ) {}

  async run(): Promise<LoadSummary> {
    const file = resolve(this.config.get<string>('CSV_PATH', '../data/productos.csv'));
    const rows = parseCsv(await readFile(file, 'utf-8'));
    const plan = planLoad(rows);

    const summary = await this.dataSource.transaction(async (manager) => {
      const before = await this.counts(manager);

      const categories = [...new Set(plan.products.map((p) => p.categoryCode))].map((code) => ({ code }));
      const subCategories = [
        ...new Map(plan.products.map((p) => [p.subCategoryCode, { code: p.subCategoryCode, categoryCode: p.categoryCode }])).values(),
      ];
      await manager.createQueryBuilder().insert().into(Category).values(categories).orIgnore().execute();
      await manager.createQueryBuilder().insert().into(SubCategory).values(subCategories).orIgnore().execute();

      // Las líneas ya importadas se saltan: recargar no duplica, no pisa ediciones ni revive eliminados.
      const imported = new Set((await manager.find(ImportedRow, { select: { hash: true } })).map((r) => r.hash));
      const pending = plan.products.filter((p) => !imported.has(rowHash(p.rawLine)));

      // ON CONFLICT DO NOTHING: respaldo si el UPC ya existe (p. ej. creado desde la API).
      for (let i = 0; i < pending.length; i += 500) {
        const chunk = pending.slice(i, i + 500).map((p) => ({
          sourceId: p.sourceId,
          upcCode: p.upcCode,
          upcDescription: p.upcDescription,
          subCategoryCode: p.subCategoryCode,
          dateAdded: p.dateAdded,
          updatedDate: p.updatedDate,
          addedBy: p.addedBy,
          modifiedBy: p.modifiedBy,
        }));
        await manager.createQueryBuilder().insert().into(Product).values(chunk).orIgnore().execute();
      }

      if (pending.length > 0) {
        await manager.createQueryBuilder().insert().into(ImportedRow)
          .values(pending.map((p) => ({ hash: rowHash(p.rawLine), lineNumber: p.lineNumber })))
          .orIgnore()
          .execute();
      }

      await manager.createQueryBuilder().insert().into(User).values(SEED_USERS)
        .orUpdate(['password', 'role'], ['username']).execute();

      // La cuarentena refleja el CSV actual. Se conservan las filas ya resueltas cuyo contenido no cambió.
      const rawLines = plan.rejected.map((r) => r.rawLine);
      await manager.createQueryBuilder().delete().from(RejectedRow)
        .where(rawLines.length ? 'resolution IS NULL OR raw_line NOT IN (:...rawLines)' : '1 = 1', { rawLines })
        .execute();
      if (plan.rejected.length > 0) {
        await manager.createQueryBuilder().insert().into(RejectedRow)
          .values(plan.rejected.map((r) => ({ lineNumber: r.lineNumber, sourceId: r.sourceId, rawLine: r.rawLine, reason: r.reason })))
          .orIgnore()
          .execute();
      }

      const after = await this.counts(manager);
      return {
        file,
        rowsInFile: rows.length,
        categories: { inserted: after.categories - before.categories, total: after.categories },
        subCategories: { inserted: after.subCategories - before.subCategories, total: after.subCategories },
        products: { inserted: after.products - before.products, total: after.products },
        users: { total: after.users },
        rejectedRows: {
          total: plan.rejected.length,
          details: plan.rejected.map((r) => ({ line: r.lineNumber, id: r.sourceId, reason: r.reason })),
        },
        duplicatesSkipped: plan.duplicatesSkipped.length,
        normalizations: plan.normalizations.map((n) => ({ line: n.lineNumber, id: n.sourceId, change: n.change })),
      } satisfies LoadSummary;
    });

    this.logger.log(
      `Carga: ${summary.products.inserted} productos nuevos (${summary.products.total} en total), ` +
        `${summary.rejectedRows.total} en cuarentena, ${summary.duplicatesSkipped} repetidas`,
    );
    return summary;
  }

  private async counts(manager: EntityManager) {
    const [categories, subCategories, products, users] = await Promise.all([
      manager.count(Category), manager.count(SubCategory), manager.count(Product), manager.count(User),
    ]);
    return { categories, subCategories, products, users };
  }
}

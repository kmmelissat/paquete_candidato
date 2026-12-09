import type { CsvRow } from './csv-rows.js';

export interface ProductToLoad {
  lineNumber: number;
  rawLine: string;
  sourceId: number;
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date;
  updatedDate: Date;
  addedBy: string;
  modifiedBy: string;
}

export interface RejectedLine {
  lineNumber: number;
  sourceId: string | null;
  rawLine: string;
  reason: string;
}

export interface LoadPlan {
  products: ProductToLoad[];
  rejected: RejectedLine[];
  /** Filas idénticas a una ya cargada (mismo Id y mismo UPC): no son errores ni pérdida de información. */
  duplicatesSkipped: { lineNumber: number; sourceId: number }[];
  /** Correcciones seguras aplicadas a filas que sí entran al catálogo. */
  normalizations: { lineNumber: number; sourceId: number; change: string }[];
}

const COLUMNS_AFTER_DESCRIPTION = 7; // UpcCode, CategoryCode, SubCategoryCode, DateAdded, UpdatedDate, AddedBy, ModifiedBy
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const LOCAL_DATE = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/;

/** Fecha ISO 8601 UTC, o dd/MM/yyyy HH:mm (se asume UTC). Devuelve null si no se puede interpretar. */
export function parseDate(value: string): { date: Date; converted: boolean } | null {
  if (ISO_UTC.test(value)) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : { date, converted: false };
  }
  const match = LOCAL_DATE.exec(value);
  if (match) {
    const [, dd, mm, yyyy, hh, mi] = match;
    const date = new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(mi)));
    const valid = date.getUTCDate() === Number(dd) && date.getUTCMonth() === Number(mm) - 1;
    return valid ? { date, converted: true } : null;
  }
  return null;
}

interface Candidate {
  row: CsvRow;
  sourceIdRaw: string;
  description: string;
  upc: string;
  category: string;
  subCategory: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
  notes: string[];
}

/**
 * Decide qué filas entran al catálogo y cuáles van a cuarentena. Función pura (sin base de datos).
 * Política: normalizar solo lo que se puede corregir sin adivinar; todo lo demás se rechaza con motivo.
 */
export function planLoad(rows: CsvRow[]): LoadPlan {
  const plan: LoadPlan = { products: [], rejected: [], duplicatesSkipped: [], normalizations: [] };
  const reject = (row: CsvRow, reason: string, sourceId: string | null) =>
    plan.rejected.push({ lineNumber: row.lineNumber, sourceId, rawLine: row.rawLine, reason });

  // 1) Estructura: una descripción con comas sin comillas produce columnas de más; se vuelve a unir.
  const candidates: Candidate[] = [];
  for (const row of rows) {
    const f = row.fields.map((value) => value.trim());
    const sourceIdRaw = f[0] ?? '';
    if (f.length < 2 + COLUMNS_AFTER_DESCRIPTION) {
      reject(row, `Estructura inválida: ${f.length} columnas (se esperaban 9)`, sourceIdRaw || null);
      continue;
    }
    const notes: string[] = [];
    const tail = f.slice(f.length - COLUMNS_AFTER_DESCRIPTION);
    const description = row.fields.slice(1, row.fields.length - COLUMNS_AFTER_DESCRIPTION).join(',').trim();
    if (f.length > 9) notes.push('descripción con coma sin comillas: se volvió a unir');
    const [upc, rawCategory, rawSubCategory, dateAdded, updatedDate, addedBy, modifiedBy] = tail as [
      string, string, string, string, string, string, string,
    ];
    // Los códigos de categoría son en mayúsculas: "lac-yog" y "LAC-YOG" son el mismo código (error solo de formato).
    const category = rawCategory.toUpperCase();
    const subCategory = rawSubCategory.toUpperCase();
    if (category !== rawCategory || subCategory !== rawSubCategory) {
      notes.push(`códigos en minúsculas ("${rawCategory}", "${rawSubCategory}"): se pasaron a mayúsculas`);
    }
    candidates.push({
      row, sourceIdRaw, description, upc, category, subCategory, dateAdded, updatedDate, addedBy, modifiedBy, notes,
    });
  }

  // 2) Mapa subcategoría → categoría, tomado de las filas que traen ambos códigos (la primera gana).
  const categoryOfSub = new Map<string, string>();
  for (const c of candidates) {
    if (c.category && c.subCategory && !categoryOfSub.has(c.subCategory)) categoryOfSub.set(c.subCategory, c.category);
  }

  const seenUpc = new Map<string, { sourceId: number; line: number }>();

  for (const c of candidates) {
    const { row } = c;
    const idRaw = c.sourceIdRaw || null;

    if (!/^\d+$/.test(c.sourceIdRaw)) {
      reject(row, `Id de origen inválido: "${c.sourceIdRaw}"`, idRaw);
      continue;
    }
    const sourceId = Number(c.sourceIdRaw);

    if (!/^\d{12}$/.test(c.upc)) {
      reject(row, `UpcCode inválido: "${c.upc}" (debe ser un número de 12 dígitos)`, idRaw);
      continue;
    }

    if (!c.subCategory) {
      reject(row, 'SubCategoryCode vacío (no se puede deducir)', idRaw);
      continue;
    }

    let category = c.category;
    if (!category) {
      const derived = categoryOfSub.get(c.subCategory);
      if (!derived) {
        reject(row, `CategoryCode vacío y la subcategoría "${c.subCategory}" no permite deducirlo`, idRaw);
        continue;
      }
      category = derived;
      c.notes.push(`CategoryCode vacío: se dedujo "${derived}" desde la subcategoría ${c.subCategory}`);
    } else if (categoryOfSub.get(c.subCategory) !== category) {
      reject(
        row,
        `La subcategoría "${c.subCategory}" pertenece a "${categoryOfSub.get(c.subCategory)}", no a "${category}"`,
        idRaw,
      );
      continue;
    }

    const added = parseDate(c.dateAdded);
    const updated = parseDate(c.updatedDate);
    if (!added || !updated) {
      reject(row, `Fecha no interpretable: DateAdded="${c.dateAdded}", UpdatedDate="${c.updatedDate}"`, idRaw);
      continue;
    }
    if (added.converted) c.notes.push(`DateAdded "${c.dateAdded}" convertida a UTC ISO 8601 (se asumió dd/MM/yyyy en UTC)`);
    if (updated.converted) c.notes.push(`UpdatedDate "${c.updatedDate}" convertida a UTC ISO 8601 (se asumió dd/MM/yyyy en UTC)`);

    const previous = seenUpc.get(c.upc);
    if (previous) {
      if (previous.sourceId === sourceId) {
        plan.duplicatesSkipped.push({ lineNumber: row.lineNumber, sourceId });
      } else {
        reject(row, `UpcCode duplicado: ya lo usa el Id ${previous.sourceId} (línea ${previous.line})`, idRaw);
      }
      continue;
    }
    if (!c.description) c.notes.push('descripción vacía: se carga vacía');
    if (c.upc !== row.fields[row.fields.length - COLUMNS_AFTER_DESCRIPTION]) c.notes.push('UpcCode con espacios: se limpió');

    seenUpc.set(c.upc, { sourceId, line: row.lineNumber });
    for (const change of c.notes) plan.normalizations.push({ lineNumber: row.lineNumber, sourceId, change });
    plan.products.push({
      lineNumber: row.lineNumber,
      rawLine: row.rawLine,
      sourceId,
      upcCode: c.upc,
      upcDescription: c.description,
      categoryCode: category,
      subCategoryCode: c.subCategory,
      dateAdded: added.date,
      updatedDate: updated.date,
      addedBy: c.addedBy,
      modifiedBy: c.modifiedBy,
    });
  }
  return plan;
}

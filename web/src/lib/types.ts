export type Role = 'admin' | 'manager';

export interface Product {
  id: number;
  upcDescription: string;
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

export interface ProductQuery {
  search: string;
  categoryCode: string;
  subCategoryCode: string;
  addedWithinDays: string;
  sort: string;
  dir: "asc" | "desc";
  page: number;
  pageSize: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Category {
  code: string;
}

export interface SubCategory {
  code: string;
  categoryCode: string;
}

/** Cuerpo para crear/editar: incluye los campos de auditoría tal como se ven en pantalla. */
export interface ProductPayload {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  addedBy: string;
  updatedDate: string;
  modifiedBy: string;
}

/** Fila del CSV que no entró al catálogo y está pendiente de corregir o descartar. */
export interface RejectedRow {
  line: number;
  sourceId: string | null;
  reason: string;
  rawLine: string;
  data: {
    upcDescription: string;
    upcCode: string;
    categoryCode: string;
    subCategoryCode: string;
    dateAdded: string;
    addedBy: string;
  };
}

/** Parte del resumen que devuelve POST /load y que se muestra al cargar el CSV. */
export interface LoadSummary {
  rowsInFile: number;
  products: { inserted: number; total: number };
  rejectedRows: { total: number };
  duplicatesSkipped: number;
}

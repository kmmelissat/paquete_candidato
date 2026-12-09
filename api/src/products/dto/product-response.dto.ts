import type { Product } from '../entities/product.entity.js';

export interface ProductResponse {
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

/** Fecha UTC ISO 8601 sin milisegundos. */
export const toIsoUtc = (date: Date): string => date.toISOString().replace(/\.\d{3}Z$/, 'Z');

/** La API nunca devuelve la entidad: se mapea al contrato público. */
export function toProductResponse(product: Product): ProductResponse {
  return {
    id: product.id,
    upcDescription: product.upcDescription,
    upcCode: product.upcCode,
    categoryCode: product.subCategory?.categoryCode ?? '',
    subCategoryCode: product.subCategoryCode,
    dateAdded: toIsoUtc(product.dateAdded),
    updatedDate: toIsoUtc(product.updatedDate),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
  };
}

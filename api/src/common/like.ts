/** Patrón "contiene" para LIKE/ILIKE; los comodines que escriba la persona se buscan como texto. */
export const containsPattern = (term: string): string => `%${term.replace(/[\\%_]/g, '\\$&')}%`;

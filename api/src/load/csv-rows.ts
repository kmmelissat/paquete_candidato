export interface CsvRow {
  /** Línea física en el archivo (el encabezado es la 1). */
  lineNumber: number;
  rawLine: string;
  fields: string[];
}

/** Separa una línea CSV respetando comillas dobles ("a,b" y "" escapado). */
export function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

/** Lee el contenido del CSV (sin el encabezado) conservando el número de línea y la línea original. */
export function parseCsv(content: string): CsvRow[] {
  const lines = content.replace(/^﻿/, '').split(/\r?\n/);
  const rows: CsvRow[] = [];
  lines.forEach((rawLine, index) => {
    if (index === 0 || rawLine.trim() === '') return;
    rows.push({ lineNumber: index + 1, rawLine, fields: splitCsvLine(rawLine) });
  });
  return rows;
}

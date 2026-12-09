import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

/**
 * Huella de cada línea del CSV que ya entró al catálogo. Al recargar se salta, aunque el producto se haya
 * editado (incluso su UPC) o eliminado. El Id de origen no sirve: el CSV lo reutiliza.
 */
@Entity('imported_rows')
export class ImportedRow {
  @PrimaryColumn({ type: 'char', length: 64 })
  hash!: string;

  @Column({ name: 'line_number', type: 'int' })
  lineNumber!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

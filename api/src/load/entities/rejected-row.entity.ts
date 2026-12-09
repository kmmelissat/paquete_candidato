import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

export type RowResolution = 'fixed' | 'discarded';

/** Cuarentena: filas del CSV que no pueden entrar al catálogo. Se conservan tal cual, con el motivo. */
@Entity('rejected_rows')
export class RejectedRow {
  /** Número de línea en el CSV (el encabezado es la línea 1). Hace la carga idempotente. */
  @PrimaryColumn({ name: 'line_number', type: 'int' })
  lineNumber!: number;

  @Column({ name: 'source_id', type: 'varchar', length: 20, nullable: true })
  sourceId!: string | null;

  @Column({ name: 'raw_line', type: 'text' })
  rawLine!: string;

  @Column({ type: 'text' })
  reason!: string;

  /** null = pendiente. Las resueltas se conservan para que una recarga no las vuelva a mostrar. */
  @Column({ type: 'varchar', length: 20, nullable: true })
  resolution!: RowResolution | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { SubCategory } from '../../categories/entities/subcategory.entity.js';

/** UPC: 12 dígitos. Se guarda como bigint (más compacto y rápido de buscar) y se expone con ceros a la izquierda. */
const upcTransformer = {
  to: (value?: string | null) => value,
  from: (value?: string | null) => (value == null ? value : String(value).padStart(12, '0')),
};

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  /** Id del registro en el CSV de origen (null si se creó desde la API). No es único: el CSV reutiliza Ids; la unicidad la da upcCode. */
  @Index()
  @Column({ name: 'source_id', type: 'int', nullable: true })
  sourceId!: number | null;

  @Index({ unique: true })
  @Column({ name: 'upc_code', type: 'bigint', transformer: upcTransformer })
  upcCode!: string;

  @Column({ name: 'upc_description', type: 'varchar', length: 255, default: '' })
  upcDescription!: string;

  @Index()
  @Column({ name: 'sub_category_code', type: 'varchar', length: 30 })
  subCategoryCode!: string;

  @ManyToOne(() => SubCategory, (subCategory) => subCategory.products, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sub_category_code', referencedColumnName: 'code' })
  subCategory?: Relation<SubCategory>;

  @Column({ name: 'date_added', type: 'timestamptz' })
  dateAdded!: Date;

  @Column({ name: 'updated_date', type: 'timestamptz' })
  updatedDate!: Date;

  @Column({ name: 'added_by', type: 'varchar', length: 100 })
  addedBy!: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 100 })
  modifiedBy!: string;
}

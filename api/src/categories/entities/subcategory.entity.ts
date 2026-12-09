import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Category } from './category.entity.js';

@Entity('subcategories')
export class SubCategory {
  @PrimaryColumn({ type: 'varchar', length: 30 })
  code!: string;

  @Index()
  @Column({ name: 'category_code', type: 'varchar', length: 20 })
  categoryCode!: string;

  @ManyToOne(() => Category, (category) => category.subCategories, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_code', referencedColumnName: 'code' })
  category?: Relation<Category>;

  @OneToMany(() => Product, (product) => product.subCategory)
  products?: Relation<Product[]>;
}

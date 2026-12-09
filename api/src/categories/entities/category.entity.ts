import { Entity, OneToMany, PrimaryColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { SubCategory } from './subcategory.entity.js';

@Entity('categories')
export class Category {
  @PrimaryColumn({ type: 'varchar', length: 20 })
  code!: string;

  @OneToMany(() => SubCategory, (subCategory) => subCategory.category)
  subCategories?: Relation<SubCategory[]>;
}

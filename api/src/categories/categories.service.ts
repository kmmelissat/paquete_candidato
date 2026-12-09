import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { containsPattern } from '../common/like.js';
import { Category } from './entities/category.entity.js';
import { SubCategory } from './entities/subcategory.entity.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(SubCategory) private readonly subCategories: Repository<SubCategory>,
  ) {}

  /** Con `search`, solo las categorías cuyo código o el de alguna subcategoría lo contiene. */
  async findAll(search?: string): Promise<{ code: string }[]> {
    const qb = this.categories.createQueryBuilder('category').orderBy('category.code', 'ASC');
    const term = search?.trim();
    if (term) {
      qb.leftJoin('category.subCategories', 'sub').where('category.code ILIKE :like OR sub.code ILIKE :like', {
        like: containsPattern(term),
      });
    }
    const categories = await qb.getMany();
    return categories.map(({ code }) => ({ code }));
  }

  async findSubCategories(categoryCode: string): Promise<{ code: string; categoryCode: string }[]> {
    if (!(await this.categories.exists({ where: { code: categoryCode } }))) {
      throw new NotFoundException(`La categoría "${categoryCode}" no existe`);
    }
    const subCategories = await this.subCategories.find({ where: { categoryCode }, order: { code: 'ASC' } });
    return subCategories.map(({ code, categoryCode: category }) => ({ code, categoryCode: category }));
  }
}

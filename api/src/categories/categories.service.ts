import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity.js';
import { SubCategory } from './entities/subcategory.entity.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(SubCategory) private readonly subCategories: Repository<SubCategory>,
  ) {}

  async findAll(): Promise<{ code: string }[]> {
    const categories = await this.categories.find({ order: { code: 'ASC' } });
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

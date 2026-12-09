import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CategoriesService } from './categories.service.js';
import { CategoryQueryDto } from './dto/category-query.dto.js';

/** Solo lectura, para llenar las listas del formulario. Admin y manager. */
@Controller('categories')
@UseGuards(AuthGuard, RolesGuard)
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  findAll(@Query() query: CategoryQueryDto) {
    return this.categories.findAll(query.search);
  }

  @Get(':categoryCode/subcategories')
  findSubCategories(@Param('categoryCode') categoryCode: string) {
    return this.categories.findSubCategories(categoryCode);
  }
}

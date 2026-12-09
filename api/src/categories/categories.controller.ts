import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CategoriesService } from './categories.service.js';

/** Solo lectura, para llenar las listas del formulario. Admin y manager. */
@Controller('categories')
@UseGuards(AuthGuard, RolesGuard)
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.categories.findAll(typeof search === 'string' ? search : undefined);
  }

  @Get(':categoryCode/subcategories')
  findSubCategories(@Param('categoryCode') categoryCode: string) {
    return this.categories.findSubCategories(categoryCode);
  }
}

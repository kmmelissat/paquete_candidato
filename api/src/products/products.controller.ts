import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ProductBodyDto } from './dto/product-body.dto.js';
import { ProductQueryDto } from './dto/product-query.dto.js';
import { ProductIdPipe } from './product-id.pipe.js';
import { ProductsService } from './products.service.js';

/** Consultar: admin y manager. Crear, editar y eliminar: solo admin (403 para manager). */
@Controller('products')
@UseGuards(AuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  /** Sin parámetros: el catálogo completo (enunciado). Con parámetros: una página filtrada. */
  @Get()
  find(@Query() query: ProductQueryDto) {
    const paged = Object.values(query).some((value) => value !== undefined);
    return paged ? this.products.findPage(query) : this.products.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ProductIdPipe) id: number) {
    return this.products.findOne(id);
  }

  @Post()
  @Roles('admin')
  create(@Body() dto: ProductBodyDto, @Req() req: AuthenticatedRequest) {
    return this.products.create(dto, req.user);
  }

  @Put(':id')
  @Roles('admin')
  update(@Param('id', ProductIdPipe) id: number, @Body() dto: ProductBodyDto, @Req() req: AuthenticatedRequest) {
    return this.products.update(id, dto, req.user);
  }

  @Patch(':id')
  @Roles('admin')
  patch(@Param('id', ProductIdPipe) id: number, @Body() dto: ProductBodyDto, @Req() req: AuthenticatedRequest) {
    return this.products.update(id, dto, req.user);
  }

  /** Lo exige el enunciado (se usa desde un enlace de la tabla). Un GET que borra no es buena práctica: ver DELETE. */
  @Get(':id/delete')
  @Roles('admin')
  removeFromLink(@Param('id', ProductIdPipe) id: number) {
    return this.products.remove(id);
  }

  /** Alternativa REST estándar al GET anterior. */
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id', ProductIdPipe) id: number) {
    return this.products.remove(id);
  }
}

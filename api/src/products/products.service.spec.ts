import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { jest } from '@jest/globals';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import type { Repository } from 'typeorm';
import type { JwtPayload } from '../auth/auth.constants.js';
import type { SubCategory } from '../categories/entities/subcategory.entity.js';
import { ProductBodyDto } from './dto/product-body.dto.js';
import type { Product } from './entities/product.entity.js';
import { ProductsService } from './products.service.js';

const admin: JwtPayload = { sub: 1, username: 'admin@prueba.local', role: 'admin' };
const subCategory = { code: 'BEB-JUG', categoryCode: 'BEB' } as SubCategory;

const validBody = (): ProductBodyDto =>
  plainToInstance(ProductBodyDto, { upcCode: '123456789012', categoryCode: 'BEB', subCategoryCode: 'BEB-JUG' });

function setup(overrides: { existingByUpc?: Partial<Product> | null; subCategory?: SubCategory | null; byId?: Product | null } = {}) {
  const stored = {
    id: 10, upcCode: '123456789012', upcDescription: '', subCategoryCode: 'BEB-JUG', subCategory,
    dateAdded: new Date('2026-01-15T14:30:00Z'), updatedDate: new Date('2026-01-15T14:30:00Z'),
    addedBy: 'x', modifiedBy: 'x', sourceId: null,
  } as Product;
  const products = {
    // findOne se usa para buscar por UPC (select id) y por id (con relaciones)
    findOne: jest.fn(async (options: { where: { id?: number; upcCode?: string } }) =>
      options.where.upcCode !== undefined ? (overrides.existingByUpc ?? null) : (overrides.byId === undefined ? stored : overrides.byId)),
    create: jest.fn((data: Partial<Product>) => Object.assign({}, stored, data)),
    save: jest.fn(async (product: Product) => Object.assign({}, product, { id: 10 })),
    delete: jest.fn(async (id: number) => ({ affected: id === 10 ? 1 : 0 })),
    find: jest.fn(async () => [stored]),
  };
  const subCategories = {
    findOne: jest.fn(async () => (overrides.subCategory === undefined ? subCategory : overrides.subCategory)),
  };
  const service = new ProductsService(products as unknown as Repository<Product>, subCategories as unknown as Repository<SubCategory>);
  return { service, products };
}

describe('Validación del cuerpo de producto (400)', () => {
  const errorsFor = (data: object) =>
    validateSync(plainToInstance(ProductBodyDto, data), { stopAtFirstError: true }).flatMap((e) => Object.values(e.constraints ?? {}));

  it('indica qué campo obligatorio falta', () => {
    const errors = errorsFor({});
    expect(errors).toEqual(expect.arrayContaining(['upcCode es obligatorio', 'categoryCode es obligatorio', 'subCategoryCode es obligatorio']));
  });

  it('rechaza un UPC que no tiene 12 dígitos', () => {
    expect(errorsFor({ upcCode: '123', categoryCode: 'BEB', subCategoryCode: 'BEB-JUG' })).toEqual(['upcCode debe ser un número de 12 dígitos']);
  });

  it('rechaza fechas que no son ISO 8601 UTC', () => {
    expect(errorsFor({ upcCode: '123456789012', categoryCode: 'BEB', subCategoryCode: 'BEB-JUG', dateAdded: '15/03/2026' })[0]).toMatch(/dateAdded/);
  });

  it('acepta un cuerpo válido', () => {
    expect(errorsFor({ upcCode: '123456789012', categoryCode: 'BEB', subCategoryCode: 'BEB-JUG', dateAdded: '2026-01-15T14:30:00Z' })).toEqual([]);
  });
});

describe('ProductsService', () => {
  it('crea un producto y devuelve fechas en ISO 8601 UTC sin milisegundos', async () => {
    const { service } = setup();
    const created = await service.create(validBody(), admin);
    expect(created).toMatchObject({ upcCode: '123456789012', categoryCode: 'BEB' });
    expect(created.dateAdded).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  });

  it('409 si el UPC ya existe', async () => {
    const { service, products } = setup({ existingByUpc: { id: 99 } });
    await expect(service.create(validBody(), admin)).rejects.toBeInstanceOf(ConflictException);
    expect(products.save).not.toHaveBeenCalled();
  });

  it('al editar, el propio producto no cuenta como UPC duplicado', async () => {
    const { service } = setup({ existingByUpc: { id: 10 } });
    await expect(service.update(10, validBody(), admin)).resolves.toMatchObject({ id: 10 });
  });

  it('al editar, el UPC de otro producto da 409', async () => {
    const { service } = setup({ existingByUpc: { id: 99 } });
    await expect(service.update(10, validBody(), admin)).rejects.toBeInstanceOf(ConflictException);
  });

  it('400 si la subcategoría no pertenece a la categoría', async () => {
    const { service } = setup({ subCategory: { code: 'LAC-LEC', categoryCode: 'LAC' } as SubCategory });
    await expect(service.create(validBody(), admin)).rejects.toThrow(/no pertenece a la categoría/);
  });

  it('400 si la subcategoría no existe', async () => {
    const { service } = setup({ subCategory: null });
    await expect(service.create(validBody(), admin)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('404 al consultar, editar o eliminar un id que no existe', async () => {
    const { service } = setup({ byId: null });
    await expect(service.findOne(999)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(999, validBody(), admin)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove(999)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('elimina un producto existente', async () => {
    const { service } = setup();
    await expect(service.remove(10)).resolves.toEqual({ id: 10, deleted: true });
  });
});

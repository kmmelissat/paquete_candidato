import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { JwtPayload } from '../auth/auth.constants.js';
import { SubCategory } from '../categories/entities/subcategory.entity.js';
import type { ProductBodyDto } from './dto/product-body.dto.js';
import type { ProductQueryDto } from './dto/product-query.dto.js';
import { ProductResponse, toProductResponse } from './dto/product-response.dto.js';
import { Product } from './entities/product.entity.js';

const PG_UNIQUE_VIOLATION = '23505';
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ProductPage {
  items: ProductResponse[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(SubCategory) private readonly subCategories: Repository<SubCategory>,
  ) {}

  async findAll(): Promise<ProductResponse[]> {
    const products = await this.products.find({ relations: { subCategory: true }, order: { id: 'ASC' } });
    return products.map(toProductResponse);
  }

  /** Una página del catálogo, con búsqueda, filtros y orden resueltos en la base. */
  async findPage(query: ProductQueryDto): Promise<ProductPage> {
    const { search, categoryCode, subCategoryCode, addedWithinDays } = query;
    const { sort = 'dateAdded', dir = 'desc', page = 1, pageSize = 10 } = query;
    const qb = this.products.createQueryBuilder('product').leftJoinAndSelect('product.subCategory', 'subCategory');

    const term = search?.trim();
    if (term) {
      // Los comodines que escriba la persona se buscan como texto.
      const like = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
      qb.andWhere(
        "(product.upcDescription ILIKE :like OR LPAD(CAST(product.upcCode AS text), 12, '0') LIKE :like)",
        { like },
      );
    }
    if (categoryCode) qb.andWhere('subCategory.categoryCode = :categoryCode', { categoryCode });
    if (subCategoryCode) qb.andWhere('product.subCategoryCode = :subCategoryCode', { subCategoryCode });
    if (addedWithinDays) {
      qb.andWhere('product.dateAdded >= :since', { since: new Date(Date.now() - addedWithinDays * DAY_MS) });
    }

    const [products, total] = await qb
      .orderBy(sort === 'categoryCode' ? 'subCategory.categoryCode' : `product.${sort}`, dir === 'asc' ? 'ASC' : 'DESC')
      .addOrderBy('product.id', 'ASC') // desempate estable entre páginas
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { items: products.map(toProductResponse), total, page, pageSize };
  }

  async findOne(id: number): Promise<ProductResponse> {
    return toProductResponse(await this.getOrFail(id));
  }

  async create(dto: ProductBodyDto, user: JwtPayload): Promise<ProductResponse> {
    await this.assertClassificationIsValid(dto);
    await this.assertUpcIsFree(dto.upcCode);

    const now = new Date();
    const product = this.products.create({
      sourceId: null,
      upcCode: dto.upcCode,
      upcDescription: dto.upcDescription ?? '',
      subCategoryCode: dto.subCategoryCode,
      dateAdded: dto.dateAdded ? new Date(dto.dateAdded) : now,
      updatedDate: dto.updatedDate ? new Date(dto.updatedDate) : now,
      addedBy: dto.addedBy ?? user.username,
      modifiedBy: dto.modifiedBy ?? user.username,
    });
    const saved = await this.save(product);
    return this.findOne(saved.id);
  }

  async update(id: number, dto: ProductBodyDto, user: JwtPayload): Promise<ProductResponse> {
    const product = await this.getOrFail(id);
    await this.assertClassificationIsValid(dto);
    await this.assertUpcIsFree(dto.upcCode, id);

    product.upcCode = dto.upcCode;
    product.upcDescription = dto.upcDescription ?? product.upcDescription;
    product.subCategoryCode = dto.subCategoryCode;
    product.subCategory = undefined; // evita que la relación cargada pise el código nuevo
    if (dto.dateAdded) product.dateAdded = new Date(dto.dateAdded);
    product.updatedDate = dto.updatedDate ? new Date(dto.updatedDate) : new Date();
    if (dto.addedBy) product.addedBy = dto.addedBy;
    product.modifiedBy = dto.modifiedBy ?? user.username;
    await this.save(product);
    return this.findOne(id);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    const result = await this.products.delete(id);
    if (!result.affected) throw new NotFoundException(`El producto con id ${id} no existe`);
    return { id, deleted: true };
  }

  private async getOrFail(id: number): Promise<Product> {
    const product = await this.products.findOne({ where: { id }, relations: { subCategory: true } });
    if (!product) throw new NotFoundException(`El producto con id ${id} no existe`);
    return product;
  }

  /** La subcategoría debe existir y pertenecer a la categoría indicada. */
  private async assertClassificationIsValid(dto: ProductBodyDto): Promise<void> {
    const subCategory = await this.subCategories.findOne({ where: { code: dto.subCategoryCode } });
    if (!subCategory) throw new BadRequestException(`La subcategoría "${dto.subCategoryCode}" no existe`);
    if (subCategory.categoryCode !== dto.categoryCode) {
      throw new BadRequestException(
        `La subcategoría "${dto.subCategoryCode}" no pertenece a la categoría "${dto.categoryCode}"`,
      );
    }
  }

  private async assertUpcIsFree(upcCode: string, exceptId?: number): Promise<void> {
    const existing = await this.products.findOne({ where: { upcCode }, select: { id: true } });
    if (existing && existing.id !== exceptId) throw new ConflictException(`El código UPC ${upcCode} ya existe`);
  }

  /** Respaldo ante carreras: la restricción UNIQUE de la base también se traduce a 409. */
  private async save(product: Product): Promise<Product> {
    try {
      return await this.products.save(product);
    } catch (error) {
      const code = (error as { driverError?: { code?: string } }).driverError?.code;
      if (code === PG_UNIQUE_VIOLATION) throw new ConflictException(`El código UPC ${product.upcCode} ya existe`);
      throw error;
    }
  }
}

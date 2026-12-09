import type { Repository } from 'typeorm';
import type { SubCategory } from '../categories/entities/subcategory.entity.js';
import { containsPattern } from '../common/like.js';
import type { Product } from './entities/product.entity.js';
import { ProductsService } from './products.service.js';

/** Query builder falso que anota las llamadas. */
function setup() {
  const calls: [string, unknown[]][] = [];
  const builder: Record<string, unknown> = {};
  for (const method of ['leftJoinAndSelect', 'andWhere', 'orderBy', 'addOrderBy', 'skip', 'take']) {
    builder[method] = (...args: unknown[]) => {
      calls.push([method, args]);
      return builder;
    };
  }
  builder.getManyAndCount = () => Promise.resolve([[], 25]);
  const service = new ProductsService(
    { createQueryBuilder: () => builder } as unknown as Repository<Product>,
    {} as Repository<SubCategory>,
  );
  const argsOf = (method: string) => calls.filter(([name]) => name === method).map(([, args]) => args);
  return { service, argsOf };
}

describe('ProductsService.findPage', () => {
  it('usa valores por defecto sin filtros', async () => {
    const { service, argsOf } = setup();
    await expect(service.findPage({})).resolves.toEqual({ items: [], total: 25, page: 1, pageSize: 10 });
    expect(argsOf('andWhere')).toHaveLength(0);
    expect(argsOf('orderBy')).toEqual([['product.dateAdded', 'DESC']]);
    expect(argsOf('skip')).toEqual([[0]]);
  });

  it('aplica filtros, orden y página', async () => {
    const { service, argsOf } = setup();
    await service.findPage({
      search: ' leche ',
      categoryCode: 'LAC',
      subCategoryCode: 'LAC-LEC',
      addedWithinDays: 7,
      sort: 'categoryCode',
      dir: 'asc',
      page: 3,
      pageSize: 5,
    });
    expect(argsOf('andWhere')).toHaveLength(4);
    expect(argsOf('andWhere')[0]?.[1]).toEqual({ like: '%leche%' });
    expect(argsOf('orderBy')).toEqual([['subCategory.categoryCode', 'ASC']]);
    expect(argsOf('skip')).toEqual([[10]]);
    expect(argsOf('take')).toEqual([[5]]);
  });

  it('los comodines se buscan como texto', () => {
    expect(containsPattern('50%_')).toBe('%50\\%\\_%');
  });
});

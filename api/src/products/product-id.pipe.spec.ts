import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ProductIdPipe } from './product-id.pipe.js';

const run = (value: string) => new ProductIdPipe().transform(value, { type: 'param', data: 'id' });

describe('ProductIdPipe', () => {
  it('acepta un id válido', async () => {
    await expect(run('15')).resolves.toBe(15);
  });

  it('404 si el id está fuera de rango', async () => {
    await expect(run('99999999999')).rejects.toThrow(NotFoundException);
  });

  it('400 si no es un número', async () => {
    await expect(run('abc')).rejects.toThrow(BadRequestException);
  });
});

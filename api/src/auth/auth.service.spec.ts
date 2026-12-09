import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jest } from '@jest/globals';
import type { Repository } from 'typeorm';
import type { User } from '../users/entities/user.entity.js';
import { AuthService } from './auth.service.js';

const admin = { id: 1, username: 'admin@prueba.local', password: 'Admin123!', role: 'admin' } as User;

function createService(user: User | null) {
  const repo = { findOne: jest.fn(async () => user) } as unknown as Repository<User>;
  return new AuthService(repo, new JwtService());
}

describe('AuthService.login', () => {
  it('devuelve un JWT HS256 firmado con el secreto recibido, con el rol y sin expiración', async () => {
    const service = createService(admin);
    const { accessToken } = await service.login(admin.username, 'Admin123!', 'secreto-front');

    const [header, payload] = accessToken.split('.').slice(0, 2).map((part) => JSON.parse(Buffer.from(part, 'base64url').toString()));
    expect(header.alg).toBe('HS256');
    expect(payload.role).toBe('admin');
    expect(payload.exp).toBeUndefined();
    await expect(service.verify(accessToken, 'secreto-front')).resolves.toMatchObject({ username: admin.username });
  });

  it('el token no se valida con un secreto distinto', async () => {
    const service = createService(admin);
    const { accessToken } = await service.login(admin.username, 'Admin123!', 'secreto-front');
    await expect(service.verify(accessToken, 'otro-secreto')).rejects.toThrow();
  });

  it('401 indicando que el usuario no existe', async () => {
    await expect(createService(null).login('nadie@x.com', 'x', 's')).rejects.toThrow(/no existe/);
    await expect(createService(null).login('nadie@x.com', 'x', 's')).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('401 indicando que la contraseña es incorrecta', async () => {
    const service = createService(admin);
    await expect(service.login(admin.username, 'mala', 's')).rejects.toThrow(/contraseña es incorrecta/);
    await expect(service.login(admin.username, 'mala', 's')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

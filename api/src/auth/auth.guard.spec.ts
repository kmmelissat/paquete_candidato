import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jest } from '@jest/globals';
import type { Repository } from 'typeorm';
import type { User } from '../users/entities/user.entity.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';

const SECRET = 'secreto-front';
const admin = { id: 1, username: 'admin@prueba.local', password: 'Admin123!', role: 'admin' } as User;
const service = new AuthService({ findOne: jest.fn(async () => admin) } as unknown as Repository<User>, new JwtService());
const guard = new AuthGuard(service);

function contextFor(request: { headers?: Record<string, string>; body?: unknown }) {
  const headers = request.headers ?? {};
  const req = { header: (name: string) => headers[name.toLowerCase()], body: request.body, user: undefined };
  return { context: { switchToHttp: () => ({ getRequest: () => req }) } as unknown as ExecutionContext, req };
}

describe('AuthGuard', () => {
  it('401 si falta el header X-Jwt-Secret', async () => {
    const { context } = contextFor({ headers: { authorization: 'Bearer abc' } });
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('401 si no hay token', async () => {
    const { context } = contextFor({ headers: { 'x-jwt-secret': SECRET } });
    await expect(guard.canActivate(context)).rejects.toThrow(/Falta el token/);
  });

  it('401 con un token inválido', async () => {
    const { context } = contextFor({ headers: { 'x-jwt-secret': SECRET, authorization: 'Bearer basura' } });
    await expect(guard.canActivate(context)).rejects.toThrow(/Token inválido/);
  });

  it('401 si el token se firmó con otro secreto', async () => {
    const { accessToken } = await service.login(admin.username, admin.password, 'otro');
    const { context } = contextFor({ headers: { 'x-jwt-secret': SECRET, authorization: `Bearer ${accessToken}` } });
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('acepta el token en Authorization: Bearer (GET) y deja el usuario en la request', async () => {
    const { accessToken } = await service.login(admin.username, admin.password, SECRET);
    const { context, req } = contextFor({ headers: { 'x-jwt-secret': SECRET, authorization: `Bearer ${accessToken}` } });
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(req.user).toMatchObject({ role: 'admin' });
  });

  it('acepta el token en el body (campo token) para crear/editar/eliminar', async () => {
    const { accessToken } = await service.login(admin.username, admin.password, SECRET);
    const { context } = contextFor({ headers: { 'x-jwt-secret': SECRET }, body: { token: accessToken, upcCode: '1' } });
    await expect(guard.canActivate(context)).resolves.toBe(true);
  });
});

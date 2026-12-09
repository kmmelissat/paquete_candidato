import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { jest } from '@jest/globals';
import type { Role } from './auth.constants.js';
import { RolesGuard } from './roles.guard.js';

function run(requiredRoles: Role[] | undefined, userRole: Role) {
  const reflector = { getAllAndOverride: jest.fn(() => requiredRoles) } as unknown as Reflector;
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user: { role: userRole } }) }),
  } as unknown as ExecutionContext;
  return () => new RolesGuard(reflector).canActivate(context);
}

describe('RolesGuard', () => {
  it('manager recibe 403 en un endpoint solo para admin (crear/editar/eliminar)', () => {
    expect(run(['admin'], 'manager')).toThrow(ForbiddenException);
  });

  it('admin puede usar un endpoint solo para admin', () => {
    expect(run(['admin'], 'admin')()).toBe(true);
  });

  it('manager puede consultar (endpoint sin restricción de rol)', () => {
    expect(run(undefined, 'manager')()).toBe(true);
  });
});

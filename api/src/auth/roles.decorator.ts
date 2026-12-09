import { SetMetadata } from '@nestjs/common';
import type { Role } from './auth.constants.js';

export const ROLES_KEY = 'roles';
/** Restringe un endpoint a ciertos roles. Sin este decorador, cualquier usuario autenticado puede entrar. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

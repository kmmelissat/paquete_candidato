import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { JWT_SECRET_HEADER, type JwtPayload } from './auth.constants.js';
import { AuthService } from './auth.service.js';

export type AuthenticatedRequest = Request & { user: JwtPayload };

/**
 * Exige un token válido (401 si falta o es inválido).
 * - GET: token en `Authorization: Bearer`.
 * - Crear/editar/eliminar: token en el body (campo `token`), como pide el enunciado.
 *   Por compatibilidad también se acepta `Authorization: Bearer` en esos métodos.
 * El secreto de verificación llega en el header `X-Jwt-Secret`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const secret = request.header(JWT_SECRET_HEADER);
    if (!secret) throw new UnauthorizedException('Falta el header X-Jwt-Secret');

    const token = this.extractToken(request);
    if (!token) throw new UnauthorizedException('Falta el token de autenticación');

    try {
      request.user = await this.auth.verify(token, secret);
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
    return true;
  }

  private extractToken(request: Request): string | undefined {
    const [scheme, bearer] = request.header('authorization')?.split(' ') ?? [];
    if (scheme?.toLowerCase() === 'bearer' && bearer) return bearer;

    const body: unknown = request.body;
    if (body && typeof body === 'object' && 'token' in body && typeof body.token === 'string' && body.token) {
      return body.token;
    }
    return undefined;
  }
}

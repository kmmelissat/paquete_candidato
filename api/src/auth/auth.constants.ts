/** Header con el secreto JWT que envía el Front en cada request (enunciado, sección 7). */
export const JWT_SECRET_HEADER = 'x-jwt-secret';

export type Role = 'admin' | 'manager';

export interface JwtPayload {
  sub: number;
  username: string;
  role: Role;
}

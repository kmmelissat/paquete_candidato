import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import type { JwtPayload } from './auth.constants.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  /** Valida credenciales y firma un JWT HS256 con el secreto recibido, sin expiración, con el rol incluido. */
  async login(username: string, password: string, secret: string): Promise<{ accessToken: string }> {
    const user = await this.users.findOne({ where: { username } });
    if (!user) throw new UnauthorizedException(`El usuario "${username}" no existe`);
    if (user.password !== password) throw new UnauthorizedException('La contraseña es incorrecta');

    const payload: JwtPayload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = await this.jwt.signAsync(payload, { secret, algorithm: 'HS256' });
    return { accessToken };
  }

  /** Verifica firma y algoritmo con el secreto recibido. Lanza si el token no es válido. */
  verify(token: string, secret: string): Promise<JwtPayload> {
    return this.jwt.verifyAsync<JwtPayload>(token, { secret, algorithms: ['HS256'] });
  }
}

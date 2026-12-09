import { BadRequestException, Controller, Get, Headers, Query } from '@nestjs/common';
import { JWT_SECRET_HEADER } from './auth.constants.js';
import { AuthService } from './auth.service.js';
import { LoginQueryDto } from './dto/login-query.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** GET /auth/login?username=&password= (así lo define el enunciado) con el secreto en X-Jwt-Secret. */
  @Get('login')
  login(@Query() query: LoginQueryDto, @Headers(JWT_SECRET_HEADER) secret?: string) {
    if (!secret) throw new BadRequestException('Falta el header X-Jwt-Secret');
    return this.auth.login(query.username, query.password, secret);
  }
}

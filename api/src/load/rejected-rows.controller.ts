import { Body, Controller, Get, Param, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ResolveRowDto } from './dto/resolve-row.dto.js';
import { RejectedRowsService } from './rejected-rows.service.js';

/** Filas del CSV que no entraron al catálogo. Consultar: admin y manager. Resolver: solo admin. */
@Controller('load/rejected')
@UseGuards(AuthGuard, RolesGuard)
export class RejectedRowsController {
  constructor(private readonly rows: RejectedRowsService) {}

  @Get()
  findPending() {
    return this.rows.findPending();
  }

  @Patch(':line')
  @Roles('admin')
  resolve(@Param('line', ParseIntPipe) line: number, @Body() dto: ResolveRowDto) {
    return this.rows.resolve(line, dto.resolution);
  }
}

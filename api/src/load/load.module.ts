import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Category } from '../categories/entities/category.entity.js';
import { SubCategory } from '../categories/entities/subcategory.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { User } from '../users/entities/user.entity.js';
import { ImportedRow } from './entities/imported-row.entity.js';
import { RejectedRow } from './entities/rejected-row.entity.js';
import { LoadController } from './load.controller.js';
import { LoadService } from './load.service.js';
import { RejectedRowsController } from './rejected-rows.controller.js';
import { RejectedRowsService } from './rejected-rows.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Category, SubCategory, Product, User, RejectedRow, ImportedRow]), AuthModule],
  controllers: [LoadController, RejectedRowsController],
  providers: [LoadService, RejectedRowsService],
})
export class LoadModule {}

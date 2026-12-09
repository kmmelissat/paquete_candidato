import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/entities/category.entity.js';
import { SubCategory } from '../categories/entities/subcategory.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { User } from '../users/entities/user.entity.js';
import { RejectedRow } from './entities/rejected-row.entity.js';
import { LoadController } from './load.controller.js';
import { LoadService } from './load.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Category, SubCategory, Product, User, RejectedRow])],
  controllers: [LoadController],
  providers: [LoadService],
})
export class LoadModule {}

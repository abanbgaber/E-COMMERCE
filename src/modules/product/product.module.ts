import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Product,
  ProductSchema,
} from './models/product.schema';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ProductRepository } from './product.repository';
import { CategoryModule } from '../category/category.module';
import { BrandModule } from '../brand/brand.module';
import { CacheModule } from '../../common/cache/cache.module';
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Product.name,
        schema: ProductSchema,
      },
    ]),
    CategoryModule,
    BrandModule,
    CacheModule
  ],
  controllers: [
    ProductController,
  ],
  providers: [
    ProductService,
    ProductRepository,
  ],
  exports: [
    ProductService,
    ProductRepository,
  ],
})
export class ProductModule {}

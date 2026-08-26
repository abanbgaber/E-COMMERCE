import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';


import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { CategoryRepository } from './category.repository';
import { Category, CategorySchema } from './models/cateogroy.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Category.name,
        schema: CategorySchema,
      },
    ]),
  ],

  controllers: [
    CategoryController,
  ],

  providers: [
    CategoryService,
    CategoryRepository,
  ],

  exports: [
    CategoryService,
    CategoryRepository,
  ],
})
export class CategoryModule {}
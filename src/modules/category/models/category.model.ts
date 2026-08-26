import { MongooseModule } from '@nestjs/mongoose';
import { Category, CategorySchema } from './cateogroy.schema';



export const CategoryModel =
  MongooseModule.forFeature([
    {
      name: Category.name,
      schema: CategorySchema,
    },
  ]);
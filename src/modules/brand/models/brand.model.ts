import { MongooseModule } from '@nestjs/mongoose';
import { Brand, BrandSchema } from './brand.scehma';



export const BrandModel =
  MongooseModule.forFeature([
    {
      name: Brand.name,
      schema: BrandSchema,
    },
  ]);
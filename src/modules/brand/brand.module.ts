import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';



import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import { BrandRepository } from './brand.repository';
import { Brand, BrandSchema } from './models/brand.scehma';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Brand.name,
        schema: BrandSchema,
      },
    ]),
  ],

  controllers: [
    BrandController,
  ],

  providers: [
    BrandService,
    BrandRepository,
  ],

  exports: [
    BrandService,
    BrandRepository,
  ],
})
export class BrandModule {}
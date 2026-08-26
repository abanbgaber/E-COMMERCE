import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseRepository } from '../../common/database/repositories/base.repositories';

import { Product } from './models/product.schema';
import { ProductDocument } from './models/product.type';

@Injectable()
export class ProductRepository
  extends BaseRepository<ProductDocument>
{
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {
    super(productModel);
  }
}
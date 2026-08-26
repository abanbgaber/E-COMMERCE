import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseRepository } from '../../common/database/repositories/base.repositories';


import { CategoryDocument } from './models/category.type';
import { Category } from './models/cateogroy.schema';

@Injectable()
export class CategoryRepository
  extends BaseRepository<CategoryDocument>
{
  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {
    super(categoryModel);
  }
}
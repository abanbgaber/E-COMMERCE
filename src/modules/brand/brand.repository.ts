import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseRepository } from '../../common/database/repositories/base.repositories';


import { BrandDocument } from './models/brand.type';
import { Brand } from './models/brand.scehma';

@Injectable()
export class BrandRepository
  extends BaseRepository<BrandDocument>
{
  constructor(
    @InjectModel(Brand.name)
    private readonly brandModel: Model<BrandDocument>,
  ) {
    super(brandModel);
  }
}
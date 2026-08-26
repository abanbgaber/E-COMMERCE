import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { Types } from 'mongoose';

import { BaseDocument } from '../../../common/database/models/base.document';
import { Category } from '../../category/models/cateogroy.schema';
import { Brand } from '../../brand/models/brand.scehma';
import {
  BaseImage,
  BaseImageSchema,
} from '../../../common/database/models/base-image.scjema';

@Schema({
  timestamps: true,
})
export class Product extends BaseDocument {
  @Prop({
    required: true,
    trim: true,
  })
  name!: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  slug!: string;

  @Prop({
    required: true,
    min: 0,
  })
  price!: number;

  @Prop({
    required: true,
    min: 0,
  })
  stock!: number;

  @Prop({
    trim: true,
  })
  description!: string;

  @Prop({
    type: Types.ObjectId,
    ref: Category.name,
    required: true,
  })
  category!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: Brand.name,
    required: true,
  })
  brand!: Types.ObjectId;

  @Prop({
    trim: true,
  })
  mainImageKey?: string;

  @Prop({
    type: [BaseImageSchema],
    default: [],
  })
  images!: BaseImage[];

  @Prop({
    type: Boolean,
    default: true,
  })
  isActive!: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

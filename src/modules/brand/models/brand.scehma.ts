import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import { BaseDocument } from '../../../common/database/models/base.document';
import { BaseImage, BaseImageSchema } from '../../../common/database/models/base-image.scjema';



@Schema({
  timestamps: true,
})
export class Brand extends BaseDocument {
  @Prop({
    required: true,
    trim: true,
  })
  name?: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  slug?: string;

  @Prop({
    trim: true,
  })
  description?: string;

  @Prop({
    type: BaseImageSchema,
  })
  logo?: BaseImage;

  @Prop({
    type: Boolean,
    default: true,
  })
  isActive?: boolean;
}

export const BrandSchema =
  SchemaFactory.createForClass(Brand);
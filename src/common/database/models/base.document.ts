import { Prop } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { COLLECTIONS } from '../../constants/collections.constant';

export abstract class BaseDocument {
  @Prop({
    type: Types.ObjectId,
    ref: COLLECTIONS.USER,
  })
  createdBy?: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: COLLECTIONS.USER,
  })
  updatedBy?: Types.ObjectId;

  @Prop({
    default: false,
  })
  isDeleted?: boolean;

  @Prop()
  deletedAt?: Date;
}

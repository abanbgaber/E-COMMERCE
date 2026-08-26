import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import { Types } from 'mongoose';
import { Product } from '../../product/entities/product.entity';
import { User } from '../../user/models/user.schema';


@Schema({
  _id: false,
})
export class CartItem {
  @Prop({
    type: Types.ObjectId,
    ref: Product.name,
    required: true,
  })
  product!: Types.ObjectId;

  @Prop({
    type: Number,
    required: true,
    min: 1,
  })
  quantity!: number;
}

export const CartItemSchema =
  SchemaFactory.createForClass(CartItem);

@Schema({
  timestamps: true,
})
export class Cart {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
    unique: true,
  })
  user!: Types.ObjectId;

  @Prop({
    type: [CartItemSchema],
    default: [],
  })
  items!: CartItem[];
}

export const CartSchema =
  SchemaFactory.createForClass(Cart);
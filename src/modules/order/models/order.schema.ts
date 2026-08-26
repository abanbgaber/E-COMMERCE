import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import { Types } from 'mongoose';

import { BaseDocument } from '../../../common/database/models/base.document';

import { User } from '../../user/models/user.schema';
import { Product } from '../../product/models/product.schema';

import {
  BaseImage,
  BaseImageSchema,
} from '../../../common/database/models/base-image.scjema';

import {
  Address,
  AddressSchema,
} from './address.schema';
import { OrderStatus, PaymentStatus } from '../type';


@Schema({
  _id: false,
})
export class OrderItem {
  // =========================
  // ORIGINAL PRODUCT
  // =========================

  @Prop({
    type: Types.ObjectId,
    ref: Product.name,
    required: true,
  })
  product!: Types.ObjectId;

  // =========================
  // PRODUCT SNAPSHOT
  // =========================

  @Prop({
    required: true,
    trim: true,
    maxlength: 150,
  })
  name!: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 200,
  })
  slug!: string;

  @Prop({
    required: true,
    min: 0,
  })
  price!: number;

  @Prop({
    type: [BaseImageSchema],
    default: [],
  })
  images!: BaseImage[];

  // =========================
  // QUANTITY
  // =========================

  @Prop({
    required: true,
    min: 1,
  })
  quantity!: number;

  // =========================
  // SUBTOTAL
  // =========================

  @Prop({
    required: true,
    min: 0,
  })
  subtotal!: number;
}

export const OrderItemSchema =
  SchemaFactory.createForClass(OrderItem);

@Schema({
  timestamps: true,
})
export class Order extends BaseDocument {
  // =========================
  // USER
  // =========================

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  user!: Types.ObjectId;

  // =========================
  // ITEMS
  // =========================

  @Prop({
    type: [OrderItemSchema],
    required: true,
    minlength: 1,
  })
  items!: OrderItem[];

  // =========================
  // SHIPPING ADDRESS
  // =========================

  @Prop({
    type: AddressSchema,
    required: true,
  })
  shippingAddress!: Address;

  // =========================
  // PRICES
  // =========================

  @Prop({
    required: true,
    min: 0,
  })
  subtotal!: number;

  @Prop({
    required: true,
    min: 0,
    default: 0,
  })
  shippingFee!: number;

  @Prop({
    required: true,
    min: 0,
  })
  total!: number;

  // =========================
  // ORDER STATUS
  // =========================

  @Prop({
    type: String,
    enum: Object.values(OrderStatus),
    default: OrderStatus.PENDING,
  })
  status!: OrderStatus;

  // =========================
  // PAYMENT STATUS
  // =========================

  @Prop({
    type: String,
    enum: Object.values(PaymentStatus),
    default: PaymentStatus.PENDING,
  })
  paymentStatus!: PaymentStatus;

  @Prop()
stripePaymentIntentId?: string;
}

export const OrderSchema =
  SchemaFactory.createForClass(Order);
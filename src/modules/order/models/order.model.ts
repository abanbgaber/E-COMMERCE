import { MongooseModule } from '@nestjs/mongoose';

import {
  Order,
  OrderSchema,
} from './order.schema';

export const OrderModel =
  MongooseModule.forFeature([
    {
      name: Order.name,
      schema: OrderSchema,
    },
  ]);
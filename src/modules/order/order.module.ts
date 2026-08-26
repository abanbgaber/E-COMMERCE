import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { OrderRepository } from './order.repository';

import { ProductModule } from '../product/product.module';
import { Order, OrderSchema } from './models/order.schema';
import { CartModule } from '../cart/cart.module';
import { StripeModule } from '../../stripe/stripe.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Order.name,
        schema: OrderSchema,
      },
    ]),
    CartModule,
    StripeModule,
    ProductModule,
  ],

  controllers: [
    OrderController,
  ],

  providers: [
    OrderService,
    OrderRepository,
  ],

  exports: [
    OrderService,
    OrderRepository,
  ],
})
export class OrderModule {}
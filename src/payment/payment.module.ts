import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { StripeModule } from '../stripe/stripe.module';
import { OrderModule } from '../modules/order/order.module';

@Module({
  imports: [
    StripeModule,
    OrderModule,
  ],
  controllers: [
    PaymentController,
  ],
  providers: [
    PaymentService,
  ],
})
export class PaymentModule {}
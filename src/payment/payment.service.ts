import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { StripeService } from '../stripe/stripe.service';
import { OrderRepository } from '../modules/order/order.repository';
import { CreatePaymentDto } from './dto/dto';


@Injectable()
export class PaymentService {
  constructor(
    private readonly stripeService: StripeService,
    private readonly orderRepository: OrderRepository,
  ) {}

  async createPayment(
    userId: string,
    createPaymentDto: CreatePaymentDto,
  ) {
    const { orderId } =
      createPaymentDto;

    // =========================
    // GET ORDER
    // =========================

    const order =
      await this.orderRepository.findById(
        orderId,
      );

    if (!order) {
      throw new NotFoundException(
        'Order not found',
      );
    }

    // =========================
    // CHECK ORDER OWNER
    // =========================

    if (
      order.user.toString() !==
      userId
    ) {
      throw new BadRequestException(
        'You cannot pay for this order',
      );
    }

    // =========================
    // CHECK PAYMENT STATUS
    // =========================

    if (
      order.paymentStatus ===
      'paid'
    ) {
      throw new BadRequestException(
        'Order is already paid',
      );
    }

    // =========================
    // CREATE STRIPE SESSION
    // =========================

    const session =
      await this.stripeService.createCheckoutSession(
        order,
      );

    return {
      message:
        'Payment session created successfully',

      paymentUrl:
        session.url,

      sessionId:
        session.id,
    };
  }
  async handleWebhook(
  rawBody: Buffer,
  signature: string,
) {
  const event =
    this.stripeService.constructWebhookEvent(
      rawBody,
      signature,
    );

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    const orderId =
      session.metadata?.orderId;

    if (!orderId) {
      throw new BadRequestException(
        'Order ID not found in Stripe session',
      );
    }
    
    await this.orderRepository.updateById(
  orderId,
  {
    paymentStatus: 'paid',
    stripePaymentIntentId:
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id,
  },
);
    /*await this.orderRepository.updateById(
      orderId,
      {
        paymentStatus: 'paid',
      },
    );*/
  }

  return {
    success: true,
  };
}
async refundPayment(
  userId: string,
  orderId: string,
) {
  const order =
    await this.orderRepository.findById(
      orderId,
    );

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  if (
    order.user.toString() !==
    userId
  ) {
    throw new BadRequestException(
      'You cannot refund this order',
    );
  }

  if (
    order.paymentStatus !==
    'paid'
  ) {
    throw new BadRequestException(
      'Only paid orders can be refunded',
    );
  }

  if (
    !order.stripePaymentIntentId
  ) {
    throw new BadRequestException(
      'Stripe Payment Intent ID not found',
    );
  }

  const refund =
    await this.stripeService.createRefund(
      order.stripePaymentIntentId,
    );

  await this.orderRepository.updateById(
    orderId,
    {
      paymentStatus: 'refunded',
    },
  );

  return {
    success: true,
    message:
      'Payment refunded successfully',
    refundId: refund.id,
  };
}
}
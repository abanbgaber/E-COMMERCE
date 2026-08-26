import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private readonly stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(
      process.env.STRIPE_SECRET_KEY!,
    );
  }

  async createCheckoutSession(
    order: any,
  ):Promise<Stripe.Checkout.Session> {
    const session =
      await this.stripe.checkout.sessions.create({
        mode: 'payment',

        line_items:
          order.items.map(
            (item: any) => ({
              price_data: {
                currency: 'egp',

                product_data: {
                  name: item.name,
                  images:
                    item.images?.length
                      ? [
                          item.images[0].url,
                        ]
                      : [],
                },

                unit_amount:
                  Math.round(
                    item.price * 100,
                  ),
              },

              quantity:
                item.quantity,
            }),
          ),

        success_url:
          'http://localhost:3000/payments/success',

        cancel_url:
          'http://localhost:3000/payments/cancel',

        metadata: {
          orderId:
            order._id.toString(),
        },
      });

    return session;
  }
  constructWebhookEvent(
  rawBody: Buffer,
  signature: string,
): Stripe.Event {
  return this.stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!,
  );
}
async createRefund(
  paymentIntentId: string,
): Promise<Stripe.Refund> {
  return this.stripe.refunds.create({
    payment_intent: paymentIntentId,
  });
}
}
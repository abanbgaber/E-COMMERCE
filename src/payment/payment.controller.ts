import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Headers,
  
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { PaymentService } from './payment.service';

import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreatePaymentDto } from './dto/dto';
import { Public } from '../common/decorators/bublic.decorator';

@Controller('payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
  ) {}

  @Post()
  async createPayment(
    @CurrentUser('sub')
    userId: string,

    @Body()
    createPaymentDto: CreatePaymentDto,
  ) {
    return this.paymentService.createPayment(
      userId,
      createPaymentDto,
    );
  }
  @Public()
  @Get('success')
  async paymentSuccess() {
    return {
      success: true,
      message: 'Payment completed successfully',
    };
  }
  @Public()
  @Get('cancel')
  async paymentCancel() {
    return {
      success: false,
      message: 'Payment was cancelled',
    };
  }

  @Public()
@Post('webhook')
async handleWebhook(
  @Req() req: RawBodyRequest<Request>,
  @Headers('stripe-signature') signature: string,
) {
  return this.paymentService.handleWebhook(
    req.rawBody!,
    signature,
  );
}

 /* @Post('webhook')
async handleWebhook(
 // @Req() req: Request,
 @Req() req: RawBodyRequest<Request>
  @Headers('stripe-signature') signature: string,
) {
  return this.paymentService.handleWebhook(
    req.rawBody,
    signature,
  );
}*/
@Post('refund')
async refundPayment(
  @CurrentUser('sub')
  userId: string,

  @Body('orderId')
  orderId: string,
) {
  return this.paymentService.refundPayment(
    userId,
    orderId,
  );
}
}


/*import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import { PaymentService } from './payment.service';

import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreatePaymentDto } from './dto/dto';

@Controller('payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
  ) {}

  @Post()
  async createPayment(
    @CurrentUser('sub')
    userId: string,

    @Body()
    createPaymentDto: CreatePaymentDto,
  ) {
    return this.paymentService.createPayment(
      userId,
      createPaymentDto,
    );
  }
}*/

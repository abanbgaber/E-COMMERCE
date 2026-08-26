import {
  IsMongoId,
  IsNotEmpty,
} from 'class-validator';

export class CreatePaymentDto {
  @IsMongoId({
    message: 'Invalid order ID',
  })
  @IsNotEmpty({
    message: 'Order ID is required',
  })
  orderId!: string;
}
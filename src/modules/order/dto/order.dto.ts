import {
    IsEnum,
    IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPostalCode,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  Transform,
  Type,
} from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';
import { OrderStatus } from '../type';

export class CreateShippingAddressDto {
  @IsString({
    message: 'Country must be a string',
  })
  @IsNotEmpty({
    message: 'Country is required',
  })
  @MinLength(2, {
    message: 'Country must be at least 2 characters',
  })
  @MaxLength(100, {
    message: 'Country cannot exceed 100 characters',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  country!: string;

  @IsString({
    message: 'City must be a string',
  })
  @IsNotEmpty({
    message: 'City is required',
  })
  @MinLength(2, {
    message: 'City must be at least 2 characters',
  })
  @MaxLength(100, {
    message: 'City cannot exceed 100 characters',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  city!: string;

  @IsString({
    message: 'State must be a string',
  })
  @IsNotEmpty({
    message: 'State is required',
  })
  @MinLength(2)
  @MaxLength(100)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  state!: string;

  @IsString()
  @IsNotEmpty({
    message: 'Street is required',
  })
  @MinLength(2)
  @MaxLength(200)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  street!: string;

  @IsString()
  @IsNotEmpty({
    message: 'Building is required',
  })
  @MaxLength(50)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  building!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  floor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  apartment?: string;

  @IsString()
  @IsNotEmpty({
    message: 'Postal code is required',
  })
  @MaxLength(20)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  postalCode!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  notes?: string;
}

/*export class CreateOrderDto {
  @ValidateNested()
  @Type(() => CreateShippingAddressDto)
  shippingAddress!: CreateShippingAddressDto;
}*/
export enum OrderSource {
  CART = 'cart',
  PRODUCT = 'product',
}

export class CreateOrderDto {
  @IsEnum(OrderSource)
  @IsNotEmpty()
  source!: OrderSource;

  // =========================
  // BUY NOW PRODUCT
  // =========================

  @IsOptional()
  @IsMongoId({
    message: 'Invalid product ID',
  })
  product?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  quantity?: number;

  // =========================
  // SHIPPING ADDRESS
  // =========================

  @ValidateNested()
  @Type(() => CreateShippingAddressDto)
  shippingAddress!: CreateShippingAddressDto;
}
export class UpdateShippingAddressDto extends PartialType(
  CreateShippingAddressDto,
) {}

export class OrderQueryDto {
  @IsOptional()
  @IsEnum(OrderStatus, {
    message: 'Invalid order status',
  })
  status?: OrderStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt({
    message: 'Page must be an integer',
  })
  @Min(1, {
    message: 'Page must be at least 1',
  })
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({
    message: 'Limit must be an integer',
  })
  @Min(1, {
    message: 'Limit must be at least 1',
  })
  @Max(100, {
    message: 'Limit cannot exceed 100',
  })
  limit = 10;
}
export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  status!: OrderStatus;
}
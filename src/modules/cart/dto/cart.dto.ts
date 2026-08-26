import {
    IsArray,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  Min,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';
export class AddToCartItemDto {
  @IsMongoId({
    message: 'Invalid product ID',
  })
  @IsNotEmpty({
    message: 'Product is required',
  })
  product!: string;

  @Type(() => Number)
  @IsInt({
    message: 'Quantity must be an integer',
  })
  @Min(1, {
    message: 'Quantity must be at least 1',
  })
  quantity!: number;
}

export class AddToCartDto {
  @IsArray()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => AddToCartItemDto)
  items!: AddToCartItemDto[];
}
/*export class AddToCartDto {
  // =========================
  // PRODUCT
  // =========================

  @IsMongoId({
    message: 'Invalid product ID',
  })
  @IsNotEmpty({
    message: 'Product is required',
  })
  product!: string;

  

  @Type(() => Number)
  @IsInt({
    message: 'Quantity must be an integer',
  })
  @Min(1, {
    message: 'Quantity must be at least 1',
  })
  quantity!: number;
}*/
export class UpdateCartItemDto {
  @Type(() => Number)
  @IsInt({
    message: 'Quantity must be an integer',
  })
  @Min(1, {
    message: 'Quantity must be at least 1',
  })
  quantity!: number;
}
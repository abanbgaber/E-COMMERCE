import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
    IsEnum,
    IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

/*export class CreateProductDto {
  @IsString({
    message: 'Product name must be a string',
  })
  @IsNotEmpty({
    message: 'Product name is required',
  })
  @MinLength(2, {
    message:
      'Product name must be at least 2 characters long',
  })
  @MaxLength(150, {
    message:
      'Product name must be at most 150 characters long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  name!: string;

  // =========================
  // SLUG
  // =========================

  @IsString({
    message: 'Product slug must be a string',
  })
  @IsNotEmpty({
    message: 'Product slug is required',
  })
  @MinLength(2, {
    message:
      'Product slug must be at least 2 characters long',
  })
  @MaxLength(200, {
    message:
      'Product slug must be at most 200 characters long',
  })
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'Product slug must contain only lowercase letters, numbers, and hyphens',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toLowerCase()
      : value,
  )
  slug!: string;

  // =========================
  // PRICE
  // =========================

  @Type(() => Number)
  @IsNumber(
    {},
    {
      message: 'Price must be a number',
    },
  )
  @Min(0, {
    message: 'Price cannot be negative',
  })
  price!: number;

  // =========================
  // STOCK
  // =========================

  @Type(() => Number)
  @IsInt({
    message: 'Stock must be an integer',
  })
  @Min(0, {
    message: 'Stock cannot be negative',
  })
  stock!: number;

  // =========================
  // DESCRIPTION
  // =========================

  @IsOptional()
  @IsString({
    message:
      'Product description must be a string',
  })
  @MinLength(10, {
    message:
      'Product description must be at least 10 characters long',
  })
  @MaxLength(2000, {
    message:
      'Product description must be at most 2000 characters long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  description?: string;

  // =========================
  // CATEGORY
  // =========================

  @IsMongoId({
    message: 'Invalid category ID',
  })
  @IsNotEmpty({
    message: 'Category is required',
  })
  category!: string;

  // =========================
  // BRAND
  // =========================

  @IsMongoId({
    message: 'Invalid brand ID',
  })
  @IsNotEmpty({
    message: 'Brand is required',
  })
  brand!: string;
}*/
export class CreateProductDto {
  // =========================
  // NAME
  // =========================

  @ApiProperty({
    description: 'Product name',
    example: 'iPhone 17 Pro Max',
    minLength: 2,
    maxLength: 150,
  })
  @IsString({
    message: 'Product name must be a string',
  })
  @IsNotEmpty({
    message: 'Product name is required',
  })
  @MinLength(2, {
    message:
      'Product name must be at least 2 characters long',
  })
  @MaxLength(150, {
    message:
      'Product name must be at most 150 characters long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  name!: string;

  // =========================
  // SLUG
  // =========================

  @ApiProperty({
    description:
      'URL-friendly unique product slug. Only lowercase letters, numbers, and hyphens are allowed.',
    example: 'iphone-17-pro-max',
    minLength: 2,
    maxLength: 200,
  })
  @IsString({
    message: 'Product slug must be a string',
  })
  @IsNotEmpty({
    message: 'Product slug is required',
  })
  @MinLength(2, {
    message:
      'Product slug must be at least 2 characters long',
  })
  @MaxLength(200, {
    message:
      'Product slug must be at most 200 characters long',
  })
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'Product slug must contain only lowercase letters, numbers, and hyphens',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toLowerCase()
      : value,
  )
  slug!: string;

  // =========================
  // PRICE
  // =========================

  @ApiProperty({
    description: 'Product price',
    example: 49999.99,
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber(
    {},
    {
      message: 'Price must be a number',
    },
  )
  @Min(0, {
    message: 'Price cannot be negative',
  })
  price!: number;

  // =========================
  // STOCK
  // =========================

  @ApiProperty({
    description: 'Initial product stock quantity',
    example: 50,
    minimum: 0,
    type: Number,
  })
  @Type(() => Number)
  @IsInt({
    message: 'Stock must be an integer',
  })
  @Min(0, {
    message: 'Stock cannot be negative',
  })
  stock!: number;

  // =========================
  // DESCRIPTION
  // =========================

  @ApiPropertyOptional({
    description: 'Product description',
    example:
      'Latest generation smartphone with advanced camera system and high-performance processor.',
    minLength: 10,
    maxLength: 2000,
  })
  @IsOptional()
  @IsString({
    message:
      'Product description must be a string',
  })
  @MinLength(10, {
    message:
      'Product description must be at least 10 characters long',
  })
  @MaxLength(2000, {
    message:
      'Product description must be at most 2000 characters long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  description?: string;

  // =========================
  // CATEGORY
  // =========================

  @ApiProperty({
    description: 'MongoDB ObjectId of the product category',
    example: '66c8a4e5f1a2b3c4d5e6f789',
  })
  @IsMongoId({
    message: 'Invalid category ID',
  })
  @IsNotEmpty({
    message: 'Category is required',
  })
  category!: string;

  // =========================
  // BRAND
  // =========================

  @ApiProperty({
    description: 'MongoDB ObjectId of the product brand',
    example: '66c8a4e5f1a2b3c4d5e6f780',
  })
  @IsMongoId({
    message: 'Invalid brand ID',
  })
  @IsNotEmpty({
    message: 'Brand is required',
  })
  brand!: string;
}

export class GetProductsDto {
  // =========================
  // PAGE
  // =========================

  @IsOptional()
  @Type(() => Number)
  @IsInt({
    message: 'Page must be an integer',
  })
  @Min(1, {
    message: 'Page must be at least 1',
  })
  page?: number = 1;

  // =========================
  // LIMIT
  // =========================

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
  limit?: number = 10;

  // =========================
  // SEARCH
  // =========================

  @IsOptional()
  @IsString({
    message: 'Search must be a string',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  search?: string;

  // =========================
  // BRAND
  // =========================

  @IsOptional()
  @IsMongoId({
    message: 'Invalid brand ID',
  })
  brand?: string;

  // =========================
  // CATEGORY
  // =========================

  @IsOptional()
  @IsMongoId({
    message: 'Invalid category ID',
  })
  category?: string;

  // =========================
  // SORT ORDER
  // =========================

  @IsOptional()
  @IsEnum(['asc', 'desc'], {
    message:
      'Sort order must be either asc or desc',
  })
  sortOrder?: 'asc' | 'desc';
}
export class UpdateProductDto extends PartialType(
  CreateProductDto,
) {}
export class DeleteProductImageDto {
  @IsString({
    message: 'Image key must be a string',
  })
  @IsNotEmpty({
    message: 'Image key is required',
  })
  @MaxLength(500, {
    message: 'Image key is too long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  key!: string;
}
export class ReplaceProductImageDto {
  @IsString({
    message: 'Image key must be a string',
  })
  @IsNotEmpty({
    message: 'Image key is required',
  })
  @MaxLength(500, {
    message: 'Image key is too long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  key!: string;
}
export class SetMainProductImageDto {
  @IsString({
    message: 'Image key must be a string',
  })
  @IsNotEmpty({
    message: 'Image key is required',
  })
  @MaxLength(500, {
    message: 'Image key is too long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  key!: string;
}
export class IncreaseStockDto {
  @Type(() => Number)
  @IsInt({
    message: 'Quantity must be an integer',
  })
  @Min(1, {
    message: 'Quantity must be at least 1',
  })
  quantity!: number;
}
export class DecreaseStockDto {
  @Type(() => Number)
  @IsInt({
    message: 'Quantity must be an integer',
  })
  @Min(1, {
    message: 'Quantity must be at least 1',
  })
  quantity!: number;
}
export class SetStockDto {
  @Type(() => Number)
  @IsInt({
    message: 'Stock must be an integer',
  })
  @Min(0, {
    message: 'Stock cannot be negative',
  })
  stock!: number;
}
export class UpdateProductPriceDto {
  @Type(() => Number)
  @IsNumber(
    {},
    {
      message: 'Price must be a number',
    },
  )
  @Min(0, {
    message: 'Price cannot be negative',
  })
  price!: number;
}

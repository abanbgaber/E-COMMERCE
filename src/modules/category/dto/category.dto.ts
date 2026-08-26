import { PartialType } from '@nestjs/mapped-types';
import { Transform, Type } from 'class-transformer';
import {
    IsEnum,
    IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateCategoryDto {
  // =========================
  // NAME
  // =========================

  @IsString({
    message: 'Category name must be a string',
  })
  @IsNotEmpty({
    message: 'Category name is required',
  })
  @MinLength(2, {
    message:
      'Category name must be at least 2 characters long',
  })
  @MaxLength(100, {
    message:
      'Category name must be at most 100 characters long',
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
    message: 'Category slug must be a string',
  })
  @IsNotEmpty({
    message: 'Category slug is required',
  })
  @MinLength(2, {
    message:
      'Category slug must be at least 2 characters long',
  })
  @MaxLength(150, {
    message:
      'Category slug must be at most 150 characters long',
  })
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'Category slug must contain only lowercase letters, numbers, and hyphens',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toLowerCase()
      : value,
  )
  slug!: string;

  // =========================
  // DESCRIPTION
  // =========================

  @IsOptional()
  @IsString({
    message:
      'Category description must be a string',
  })
  @MinLength(10, {
    message:
      'Category description must be at least 10 characters long',
  })
  @MaxLength(500, {
    message:
      'Category description must be at most 500 characters long',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  description?: string;
}
export class GetCategoriesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({
    message: 'Page must be an integer',
  })
  @Min(1, {
    message: 'Page must be at least 1',
  })
  page?: number = 1;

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

  @IsOptional()
  @IsEnum(['asc', 'desc'], {
    message:
      'Sort order must be either asc or desc',
  })
  sortOrder?: 'asc' | 'desc';
}
export class UpdateCategoryDto extends PartialType(
  CreateCategoryDto,
) {}


export class CategoryQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  isActive?: string;
}


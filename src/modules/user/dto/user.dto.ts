import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { Gender, Role, UserStatus } from '../../../common/enums/user.enums';
import { Transform, Type } from 'class-transformer';

export class UpdateProfileDto {
  @IsOptional()
  @IsString({
    message: 'First name must be a string',
  })
  @MinLength(2, {
    message: 'First name must be at least 2 characters long',
  })
  @MaxLength(50, {
    message: 'First name must be at most 50 characters long',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  firstName?: string;

  @IsOptional()
  @IsString({
    message: 'Last name must be a string',
  })
  @MinLength(2, {
    message: 'Last name must be at least 2 characters long',
  })
  @MaxLength(50, {
    message: 'Last name must be at most 50 characters long',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  lastName?: string;

  @IsOptional()
  @IsEnum(Gender, {
    message: 'Invalid gender',
  })
  gender?: Gender;

  @IsOptional()
  @IsDateString(
    {},
    {
      message: 'Invalid date of birth',
    },
  )
  dateOfBirth?: string;

  @IsOptional()
  @IsPhoneNumber('EG', {
    message: 'Invalid Egyptian phone number',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  phone?: string;
}

export class GetUsersDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sort?: string;
}

export class UpdateUserStatusDto {
  @IsEnum(UserStatus)
  status!: UserStatus;
}

export class UpdateUserRoleDto {
  @IsEnum(Role)
  role!: Role;
}

export class AdminResetPasswordDto {
  @IsString()
  @MinLength(8)
  newPassword!: string;
}

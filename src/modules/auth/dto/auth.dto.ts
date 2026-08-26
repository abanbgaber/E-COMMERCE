import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { Transform } from 'class-transformer';

import { Gender } from '../../../common/enums/user.enums';
import { PasswordMatch } from '../../../common/decorators/is-password.decorator';

export class SignUpDto {
  @IsString({
    message: 'First name must be a string',
  })
  @IsNotEmpty({
    message: 'First name is required',
  })
  @MinLength(2, {
    message: 'First name must be at least 2 characters long',
  })
  @MaxLength(50, {
    message: 'First name must be at most 50 characters long',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  firstName!: string;

  @IsString({
    message: 'Last name must be a string',
  })
  @IsNotEmpty({
    message: 'Last name is required',
  })
  @MinLength(2, {
    message: 'Last name must be at least 2 characters long',
  })
  @MaxLength(50, {
    message: 'Last name must be at most 50 characters long',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  lastName!: string;

  @IsOptional()
  @IsEmail(
    {},
    {
      message: 'Invalid email format',
    },
  )
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email?: string;

  @IsOptional()
  @IsPhoneNumber('EG', {
    message: 'Invalid Egyptian phone number',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  phone?: string;

  @IsString({
    message: 'Password must be a string',
  })
  @IsNotEmpty({
    message: 'Password is required',
  })
  @MinLength(8, {
    message: 'Password must be at least 8 characters long',
  })
  @MaxLength(128, {
    message: 'Password must be at most 128 characters long',
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  })
  password!: string;

  @IsString({
    message: 'Confirm password must be a string',
  })
  @IsNotEmpty({
    message: 'Confirm password is required',
  })
  @PasswordMatch('password', {
    message: 'Passwords do not match',
  })
  confirmPassword!: string;

  @IsOptional()
  @IsEnum(Gender, {
    message: 'Invalid gender',
  })
  gender?: Gender;
}

export class LoginDto {
  @IsString({
    message: 'Email or phone must be a string',
  })
  @IsNotEmpty({
    message: 'Email or phone is required',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  emailOrPhone!: string;

  @IsString({
    message: 'Password must be a string',
  })
  @IsNotEmpty({
    message: 'Password is required',
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  })
  password!: string;
}

export class VerifyEmailDto {
  @IsEmail(
    {},
    {
      message: 'Invalid email format',
    },
  )
  @IsNotEmpty({
    message: 'Email is required',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email!: string;

  @IsString({
    message: 'Verification code must be a string',
  })
  @IsNotEmpty({
    message: 'Verification code is required',
  })
  @Matches(/^\d{6}$/, {
    message: 'Verification code must contain exactly 6 digits',
  })
  code!: string;
}

export class ForgotPasswordDto {
  @IsEmail(
    {},
    {
      message: 'Please provide a valid email address',
    },
  )
  @IsNotEmpty({
    message: 'Email is required',
  })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email!: string;
}

export class ResetPasswordDto {
  @IsString()
  resetToken!: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/, {
    message:
      'Password must contain uppercase, lowercase, number and special character',
  })
  password!: string;

  @PasswordMatch('password')
  confirmPassword!: string;
}

export class ChangePasswordDto {
  @IsString({
    message: 'Current password must be a string',
  })
  @IsNotEmpty({
    message: 'Current password is required',
  })
  currentPassword!: string;

  @IsString({
    message: 'New password must be a string',
  })
  @IsNotEmpty({
    message: 'New password is required',
  })
  @MinLength(8, {
    message: 'New password must be at least 8 characters long',
  })
  @MaxLength(128, {
    message: 'New password must be at most 128 characters long',
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/, {
    message:
      'New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  })
  newPassword!: string;

  @IsString({
    message: 'Confirm password must be a string',
  })
  @IsNotEmpty({
    message: 'Confirm password is required',
  })
  confirmPassword!: string;
}

export class RefreshTokenDto {
  @IsString({
    message: 'Refresh token must be a string',
  })
  @IsNotEmpty({
    message: 'Refresh token is required',
  })
  refreshToken!: string;
}

export class GoogleLoginDto {
  @IsString()
  accessToken!: string;
}

export class FacebookLoginDto {
  @IsString()
  accessToken!: string;
}

export class VerifyForgotPasswordOtpDto {
  @IsEmail(
    {},
    {
      message: 'Please provide a valid email address',
    },
  )
  @IsNotEmpty({
    message: 'Email is required',
  })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email!: string;

  @IsString({
    message: 'OTP code must be a string',
  })
  @IsNotEmpty({
    message: 'OTP code is required',
  })
  @Length(6, 6, {
    message: 'OTP code must be exactly 6 digits',
  })
  @Matches(/^\d{6}$/, {
    message: 'OTP code must contain numbers only',
  })
  code!: string;
}

export class ChangeEmailDto {
  @IsEmail(
    {},
    {
      message: 'Invalid email format',
    },
  )
  @IsNotEmpty({
    message: 'New email is required',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  newEmail!: string;
}

export class VerifyChangeEmailOtpDto {
  @IsEmail(
    {},
    {
      message: 'Invalid email format',
    },
  )
  @IsNotEmpty({
    message: 'Email is required',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  newEmail!: string;

  @IsString({
    message: 'OTP must be a string',
  })
  @IsNotEmpty({
    message: 'OTP is required',
  })
  @Length(6, 6, {
    message: 'OTP must be 6 characters',
  })
  code!: string;
}

export class ResendVerificationOtpDto {
  @IsEmail(
    {},
    {
      message: 'Invalid email format',
    },
  )
  @IsNotEmpty({
    message: 'Email is required',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email!: string;
}

export class ReactivateAccountDto {
  @IsString({
    message: 'Email must be a string',
  })
  @IsNotEmpty({
    message: 'Email is required',
  })
  @IsEmail(
    {},
    {
      message: 'Invalid email format',
    },
  )
  @MaxLength(254, {
    message: 'Email is too long',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email!: string;
}

export class VerifyReactivateAccountDto {
  @IsString({
    message: 'Email must be a string',
  })
  @IsNotEmpty({
    message: 'Email is required',
  })
  @IsEmail(
    {},
    {
      message: 'Invalid email format',
    },
  )
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email!: string;

  @IsString({
    message: 'OTP must be a string',
  })
  @IsNotEmpty({
    message: 'OTP is required',
  })
  @Length(6, 6, {
    message: 'OTP must be 6 digits',
  })
  code!: string;
}

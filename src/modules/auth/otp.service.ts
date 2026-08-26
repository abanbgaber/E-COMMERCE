import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';

import { OtpRepository } from './otp.repository';
import { OtpType } from './otp.schema';

@Injectable()
export class OtpService {
  constructor(
    private readonly otpRepository: OtpRepository,
  ) {}

  generateOtp(length = 6): string {
    let otp = '';

    for (let i = 0; i < length; i++) {
      otp += Math.floor(Math.random() * 10);
    }

    return otp;
  }
async createOtp(
  email: string,
  type: OtpType,
  expiresInMinutes = 10,
  
) {
  const latestOtp =
    await this.otpRepository.findLatestOtp(email);

  if (
    latestOtp &&
    !latestOtp.isUsed &&
    latestOtp.expiresAt &&
    latestOtp.expiresAt > new Date()
  ) {
    await this.otpRepository.softDelete(
      latestOtp._id.toString(),
    );
  }

  const code = this.generateOtp();

  const expiresAt = new Date(
    Date.now() +
      expiresInMinutes * 60 * 1000,
  );

  return this.otpRepository.create({
    email,
    code,
    type,
    expiresAt,
    isUsed: false,
    attempts: 0,
  });
}
  /*async createOtp(
    email: string,
    type: OtpType,
    expiresInMinutes = 10,
  ) {
    const latestOtp =
      await this.otpRepository.findLatestOtp(email);

    if (
      latestOtp &&
      !latestOtp.isUsed &&
      latestOtp.expiresAt &&
      latestOtp.expiresAt > new Date()
    ) {
      await this.otpRepository.softDelete(
        latestOtp._id.toString(),
      );
    }

    const code = this.generateOtp();

    const expiresAt = new Date(
      Date.now() + expiresInMinutes * 60 * 1000,
    );

    return this.otpRepository.create({
      email,
      code,
      type,
      expiresAt,
      isUsed: false,
      attempts: 0,
    });
  }*/

  async verifyOtp(
    email: string,
    code: string,
  ): Promise<boolean> {
    const otp =
      await this.otpRepository.findValidOtp(
        email,
        code,
      );

    if (!otp) {
      throw new BadRequestException(
        'Invalid OTP',
      );
    }

    if (
      otp.expiresAt &&
      otp.expiresAt < new Date()
    ) {
      throw new BadRequestException(
        'OTP has expired',
      );
    }

    if (otp.isUsed) {
      throw new BadRequestException(
        'OTP already used',
      );
    }

    await this.otpRepository.updateById(
      otp._id.toString(),
      {
        isUsed: true,
      },
    );

    return true;
  }

  async resendOtp(
    email: string,
    type: OtpType,
  ) {
    return this.createOtp(
      email,
      type,
    );
  }

  async getLatestOtp(
    email: string,
  ) {
    return this.otpRepository.findLatestOtp(
      email,
    );
  }

  async deleteOtp(id: string) {
    return this.otpRepository.softDelete(id);
  }

  async deleteByEmail(
    email: string,
  ) {
    const otp =
      await this.otpRepository.findLatestOtp(
        email,
      );

    if (!otp) {
      return;
    }

    await this.otpRepository.softDelete(
      otp._id.toString(),
    );
  }

  async markAsUsed(id: string) {
    return this.otpRepository.updateById(id, {
      isUsed: true,
    });
  }
}
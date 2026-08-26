import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseRepository } from '../../common/database/repositories/base.repositories';
import { OtpDocument } from './otp.type';
import { Otp } from './otp.schema';



@Injectable()
export class OtpRepository extends BaseRepository<OtpDocument> {
  constructor(
    @InjectModel(Otp.name)
    private readonly otpModel: Model<OtpDocument>,
  ) {
    super(otpModel);
  }

  async findValidOtp(
    email: string,
    code: string,
  ): Promise<OtpDocument | null> {
    return this.findOne({
      email,
      code,
      isUsed: false,
    });
  }

  async findLatestOtp(
    email: string,
  ): Promise<OtpDocument | null> {
    return this.otpModel
      .findOne({
        email,
        isDeleted: false,
      })
      .sort({
        createdAt: -1,
      });
  }
}
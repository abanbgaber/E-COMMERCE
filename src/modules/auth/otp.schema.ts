import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseDocument } from '../../common/database/models/base.document';
//import { BaseDocument } from '../../../common/database/models/base.document';

export enum OtpType {
  VERIFY_EMAIL = 'VERIFY_EMAIL',
  FORGOT_PASSWORD = 'FORGOT_PASSWORD',
  PHONE_VERIFICATION = 'PHONE_VERIFICATION',
  CHANGE_PHONE = 'CHANGE_PHONE',
  REACTIVATE_ACCOUNT = 'REACTIVATE_ACCOUNT',
}

@Schema({
  timestamps: true,
})
export class Otp extends BaseDocument {
  @Prop({
    required: true,
    lowercase: true,
    trim: true,
  })
  email?: string;

  @Prop({
    required: true,
  })
  code?: string;

  @Prop({
    type: String,
    enum: OtpType,
    required: true,
  })
  type?: OtpType;

  @Prop({
    required: true,
    expires: 0,
  })
  expiresAt?: Date;

  @Prop({
    default: false,
  })
  isUsed?: boolean;

  @Prop({
    default: 0,
  })
  attempts?: number;
}

export const OtpSchema = SchemaFactory.createForClass(Otp);

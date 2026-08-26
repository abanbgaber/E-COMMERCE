import { Prop, Schema, SchemaFactory, Virtual } from '@nestjs/mongoose';

import { UserProvider, UserProviderSchema } from './user-provider.schema';
import {
  BaseImage,
  BaseImageSchema,
} from '../../../common/database/models/base-image.scjema';
import { Gender, Role, UserStatus } from '../../../common/enums/user.enums';
import { BaseDocument } from '../../../common/database/models/base.document';

@Schema({
  timestamps: true,
})
export class User extends BaseDocument {
  @Prop({
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50,
  })
  firstName?: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50,
  })
  lastName?: string;

  @Virtual({
    get: function (this: User) {
      return `${this.firstName} ${this.lastName}`;
    },
  })
  username?: string;

  @Prop({
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    sparse: true,
  })
  email?: string;

  @Prop({
    type: String,
    trim: true,
    unique: true,
    sparse: true,
  })
  phone?: string;

  @Prop({
    type: String,
    select: false,
  })
  password?: string;

  @Prop({
    type: [UserProviderSchema],
    default: [],
  })
  providers?: UserProvider[];

  @Prop({
    type: BaseImageSchema,
  })
  image?: BaseImage;

  @Prop({
    type: String,
    enum: Gender,
  })
  gender?: Gender;

  @Prop({
    type: Date,
  })
  dateOfBirth?: Date;

  @Prop({
    type: String,
    enum: Role,
    default: Role.CUSTOMER,
  })
  role?: Role;

  @Prop({
    type: String,
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status?: UserStatus;

  @Prop({
    type: Boolean,
    default: false,
  })
  isEmailVerified?: boolean;

  @Prop({
    type: Boolean,
    default: false,
  })
  isPhoneVerified?: boolean;

  @Prop()
  lastLoginAt?: Date;

  @Prop()
  passwordChangedAt?: Date;

  @Prop({
    type: String,
    select: false,
  })
  refreshTokenHash?: string;

  @Prop({
    type: Number,
    default: 0,
  })
  refreshTokenVersion?: number;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toJSON', {
  virtuals: true,
});

UserSchema.set('toObject', {
  virtuals: true,
});

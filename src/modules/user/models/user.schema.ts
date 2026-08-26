import { Prop, Schema, SchemaFactory, Virtual } from '@nestjs/mongoose';
//import { BaseDocument } from '../../../common/database/models/base.document';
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
  // =========================
  // NAME
  // =========================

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

  // =========================
  // USERNAME
  // =========================

  @Virtual({
    get: function (this: User) {
      return `${this.firstName} ${this.lastName}`;
    },
  })
  username?: string;

  // =========================
  // EMAIL
  // =========================

  @Prop({
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    sparse: true,
  })
  email?: string;

  // =========================
  // PHONE
  // =========================

  @Prop({
    type: String,
    trim: true,
    unique: true,
    sparse: true,
  })
  phone?: string;

  // =========================
  // PASSWORD
  // =========================

  @Prop({
    type: String,
    select: false,
  })
  password?: string;

  // =========================
  // AUTH PROVIDERS
  // =========================

  @Prop({
    type: [UserProviderSchema],
    default: [],
  })
  providers?: UserProvider[];

  // =========================
  // PROFILE IMAGE
  // =========================

  @Prop({
    type: BaseImageSchema,
  })
  image?: BaseImage;

  // =========================
  // PERSONAL DATA
  // =========================

  @Prop({
    type: String,
    enum: Gender,
  })
  gender?: Gender;

  @Prop({
    type: Date,
  })
  dateOfBirth?: Date;

  // =========================
  // AUTHORIZATION
  // =========================

  @Prop({
    type: String,
    enum: Role,
    default: Role.CUSTOMER,
  })
  role?: Role;

  // =========================
  // ACCOUNT STATUS
  // =========================

  @Prop({
    type: String,
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status?: UserStatus;

  // =========================
  // VERIFICATION
  // =========================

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

  // =========================
  // LOGIN TRACKING
  // =========================

  @Prop()
  lastLoginAt?: Date;

  @Prop()
  passwordChangedAt?: Date;

  // =========================
  // REFRESH TOKEN VERSION
  // =========================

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

// =========================
// VIRTUALS
// =========================

UserSchema.set('toJSON', {
  virtuals: true,
});

UserSchema.set('toObject', {
  virtuals: true,
});

/*@Schema({
  timestamps: true,
  toObject: { virtuals: true },
  toJSON: { virtuals: true },
})
export class User extends BaseDocument {

  @Prop({
    type: String,
    required: true,
    trim: true,
    minLength: [3, 'First name must be at least 3 characters long'],
    maxLength: [20, 'First name must be at most 20 characters long'],
  })
  firstName?: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
    minLength: [3, 'First name must be at least 3 characters long'],
    maxLength: [20, 'First name must be at most 20 characters long'],
  })
  lastName?: string;

  // Generated automatically from firstName + lastName
  @Virtual({
    get: function (this: User) {
      return `${this.firstName} ${this.lastName}`;
    },
  })
  username?: string;

  @Prop({
    lowercase: true,
    trim: true,
  })
  email?: string;

  @Prop({
    trim: true,
  })
  phone?: string;

  @Prop({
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
    default: false,
  })
  isEmailVerified?: boolean;

  @Prop({
    default: false,
  })
  isPhoneVerified?: boolean;

  @Prop()
  lastLoginAt?: Date;

  @Prop()
  passwordChangedAt?: Date;

  @Prop({
    default: 0,
  })
  refreshTokenVersion?: number;
}

export const UserSchema = SchemaFactory.createForClass(User);*/

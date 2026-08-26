import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AuthProvider } from '../../../common/enums/user.enums';

@Schema({
  _id: false,
})
export class UserProvider {
  @Prop({
    type: String,
    enum: AuthProvider,
    required: true,
  })
  provider?: AuthProvider;

  @Prop({
    trim: true,
  })
  providerId?: string;

  @Prop({
    required: true,
    lowercase: true,
    trim: true,
  })
  email?: string;



  @Prop({
    default: Date.now,
  })
  linkedAt?: Date;
}

export const UserProviderSchema =
  SchemaFactory.createForClass(UserProvider);
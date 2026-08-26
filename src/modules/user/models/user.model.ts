import { MongooseModule } from '@nestjs/mongoose';
import { User } from './user.schema';
import { UserSchema } from './user.schema';

export const UserModel = MongooseModule.forFeature([
  {
    name: User.name,
    schema: UserSchema,
  },
]);

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './models/user.schema';
import { UserDocument } from './models/user.type';
import { BaseRepository } from '../../common/database/repositories/base.repositories';

@Injectable()
export class UserRepository extends BaseRepository<UserDocument> {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {
    super(userModel);
  }

  async findByProviderId(
    provider: string,
    providerId: string,
  ): Promise<UserDocument | null> {
    return this.findOne({
      providers: {
        $elemMatch: {
          provider,
          providerId,
        },
      },
    });
  }
}

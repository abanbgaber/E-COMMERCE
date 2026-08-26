import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { User } from './models/user.schema';
import { UserProvider } from './models/user-provider.schema';
import { AuthProvider, Role, UserStatus } from '../../common/enums/user.enums';
import { UpdateProfileDto, UpdateUserRoleDto, UpdateUserStatusDto } from './dto/user.dto';
import { AwsService } from '../../common/aws/aws.service';
import { PaginationOptions } from '../../common/database/types/pagination.type';
import * as bcrypt from 'bcrypt'
import { QueryOptions } from '../../common/database/types/query-options.type';
import { UpdateQuery } from 'mongoose';
@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly awsService: AwsService
  ) {}
  async create(user: Partial<User>) {
    return this.userRepository.create(user);
  }
  async findById(id: string,options?:QueryOptions) {
    return this.userRepository.findById(id,options);
  }
  async findByEmail(email: string , options?: QueryOptions) {
    console.log('OPTIONS:', options);
    return this.userRepository.findByField(
      'email',
      email.toLowerCase(),
      options
    );
  }
  async findByPhone(phone: string, options?: QueryOptions) {
    return this.userRepository.findByField(
      'phone',phone,options);
  }
  async findByUsername(username: string) {
    return this.userRepository.findByField(
      'username',
      username.toLowerCase(),
    );
  }
  async findByProvider(
    provider: AuthProvider,
    providerId: string,
  ) {
    return this.userRepository.findByProviderId(
      provider,
      providerId,
    );
  }
  async existsByEmail(email: string) {
    return this.userRepository.exists({
      email: email.toLowerCase(),
    });
  }
  async existsByPhone(phone: string) {
    return this.userRepository.exists({
      phone,
    });
  }
  async linkProvider(
    userId: string,
    provider: UserProvider,
  ) {
    return this.userRepository.updateById(userId, {
      $push: {
        providers: provider,
      },
    });
  }
  async updateById(
  id: string,
  data: UpdateQuery<User>,
) {
  return this.userRepository.updateById(
    id,
    data,
  );
}
  async updateLastLogin(userId: string) {
    return this.userRepository.updateById(userId, {
      lastLoginAt: new Date(),
    });
  }
  async updatePassword(
    userId: string,
    password: string,
  ) {
    return this.userRepository.updateById(userId, {
      password,
      passwordChangedAt: new Date(),
    });
  }
  async deleteAccount(userId: string) {
  const user = await this.userRepository.softDelete(userId);

  if (!user) {
    throw new NotFoundException('User not found');
  }

  return {
    message: 'Account deleted successfully',
  };
}
async updateEmail(
  userId: string,
  email: string,
) {
  return this.userRepository.updateById(
    userId,
    {
      email,
    },
  );
}
async updateEmailVerification(
  userId: string,
  isEmailVerified: boolean,
) {
  return this.userRepository.updateById(
    userId,
    {
      isEmailVerified,
    },
  );
}
async logoutAllDevices(userId: string) {
  await this.incrementRefreshTokenVersion(
    userId,
  );

  return {
    message: 'Logged out from all devices successfully',
  };
}
  async incrementRefreshTokenVersion(
    userId: string,
  ) {
    return this.userRepository.updateById(userId, {
      $inc: {
        refreshTokenVersion: 1,
      },
    });
  }
  async updateRefreshTokenVersion(
    userId: string,
    version: number,
  ) {
    return this.userRepository.updateById(userId, {
      refreshTokenVersion: version,
    });
  }
  async deactivateAccount(userId: string) {
  return this.userRepository.updateById(
    userId,
    {
      status: UserStatus.INACTIVE,
    },
  );
}
//user muthod
async updateProfile(
  userId: string,
  updateProfileDto: UpdateProfileDto,
) {
  const user =
    await this.userRepository.updateById(
      userId,
      updateProfileDto,
    );

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  return {
    message: 'Profile updated successfully',
    user,
  };
}
async uploadProfileImage(
  userId: string,
  file: Express.Multer.File,
) {
  // =========================
  // USER ID
  // =========================

  if (!userId) {
    throw new UnauthorizedException(
      'User not found',
    );
  }

  // =========================
  // FILE
  // =========================

  if (!file) {
    throw new BadRequestException(
      'Profile image is required',
    );
  }

  // =========================
  // FIND USER
  // =========================

  const user =
    await this.userRepository.findById(
      userId,
    );

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  // =========================
  // OLD IMAGE
  // =========================

  const oldImageKey =
    user.image?.key;

  // =========================
  // UPLOAD NEW IMAGE
  // =========================

  const uploadedImage =
    await this.awsService.uploadFile(
      file,
      'users/profile',
    );

  try {
    // =========================
    // UPDATE USER
    // =========================

    const updatedUser =
      await this.userRepository.updateById(
        userId,
        {
          image: {
            key: uploadedImage.key,
            mimeType: uploadedImage.mimeType,
            size: uploadedImage.size,
          },
        },
      );

    if (!updatedUser) {
      throw new NotFoundException(
        'User not found',
      );
    }

    // =========================
    // DELETE OLD IMAGE
    // =========================

    if (
      oldImageKey &&
      oldImageKey !== uploadedImage.key
    ) {
      await this.awsService.deleteFile(
        oldImageKey,
      );
    }

    // =========================
    // RESPONSE
    // =========================

    return {
      message:
        'Profile image uploaded successfully',

      image: updatedUser.image,
    };
  } catch (error) {
    // =========================
    // DELETE NEW IMAGE
    // IF DATABASE UPDATE FAILED
    // =========================

    await this.awsService.deleteFile(
      uploadedImage.key,
    );

    throw error;
  }
}
/*async uploadProfileImage(
  userId: string,
  file: Express.Multer.File,
) {
  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  // Delete old image from S3
  if (user.image?.key) {
    await this.awsService.deleteFile(
      user.image.key,
    );
  }

  // Upload new image
  const uploadedImage =
    await this.awsService.uploadFile(
      file,
      'users/profile',
    );

  // Save image information in database
  const updatedUser =
    await this.userRepository.updateById(
      userId,
      {
        image: {
          key: uploadedImage.key,
          mimeType: uploadedImage.mimeType,
          size: uploadedImage.size,
        },
      },
    );

  if (!updatedUser) {
    throw new NotFoundException(
      'User not found',
    );
  }

  return {
    message:
      'Profile image uploaded successfully',

    image: updatedUser.image,
  };
}*/
 async deleteProfileImage(userId: string) {
  // =========================
  // FIND USER
  // =========================

  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  // =========================
  // CHECK IMAGE
  // =========================

  if (!user.image?.key) {
    throw new BadRequestException(
      'User does not have a profile image',
    );
  }

  // Save old key before removing
  // image from database
  const imageKey = user.image.key;

  // =========================
  // REMOVE IMAGE FROM DATABASE
  // =========================

  const updatedUser =
    await this.userRepository.updateById(
      userId,
      {
        $unset: {
          image: 1,
        },
      },
    );

  if (!updatedUser) {
    throw new NotFoundException(
      'User not found',
    );
  }

  // =========================
  // DELETE IMAGE FROM S3
  // =========================

  await this.awsService.deleteFile(
    imageKey,
  );

  // =========================
  // RESPONSE
  // =========================

  return {
    message:
      'Profile image deleted successfully',
  };
}
/*async deleteProfileImage(userId: string) {
  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  if (!user.image?.key) {
    throw new BadRequestException(
      'User does not have a profile image',
    );
  }

  await this.awsService.deleteFile(
    user.image.key,
  );

  await this.userRepository.updateById(
    userId,
    {
      image: undefined,
    },
  );

  return {
    message:
      'Profile image deleted successfully',
  };
}*/
async getAllUsers(
  options: PaginationOptions = {},
) {
  return this.userRepository.paginate(
    options,
  );
}
async getUserById(userId: string) {
  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  return user;
}
/*async updateUserStatus(
  userId: string,
  status: UserStatus,
) {
  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  const updatedUser =
    await this.userRepository.updateById(
      userId,
      {
        status,
      },
    );

  return {
    message:
      'User status updated successfully',
    user: updatedUser,
  };
}*/
/*async updateUserRole(
  userId: string,
  role: Role,
) {
  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  const updatedUser =
    await this.userRepository.updateById(
      userId,
      {
        role,
      },
    );

  return {
    message:
      'User role updated successfully',

    user: updatedUser,
  };
}*/
async updateUserStatus(
  userId: string,
  updateUserStatusDto: UpdateUserStatusDto,
) {
  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  const updatedUser =
    await this.userRepository.updateById(
      userId,
      updateUserStatusDto,
    );

  return {
    message:
      'User status updated successfully',
    user: updatedUser,
  };
}
async updateUserRole(
  userId: string,
  updateUserRoleDto: UpdateUserRoleDto,
) {
  const user =
    await this.userRepository.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  const updatedUser =
    await this.userRepository.updateById(
      userId,
      updateUserRoleDto,
    );

  return {
    message:
      'User role updated successfully',
    user: updatedUser,
  };
}
}






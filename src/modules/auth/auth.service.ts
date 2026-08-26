import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { MailService } from '../../common/mail/mail.service';
import { OtpService } from './otp.service';
import {
  LoginDto,
  SignUpDto,
  VerifyEmailDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  RefreshTokenDto,
  ChangePasswordDto,
  ChangeEmailDto,
  VerifyForgotPasswordOtpDto,
  VerifyChangeEmailOtpDto,
  ResendVerificationOtpDto,
  ReactivateAccountDto,
  VerifyReactivateAccountDto,
} from './dto/auth.dto';
import { AuthProvider, UserStatus } from '../../common/enums/user.enums';
import { OtpType } from './otp.schema';
import { JwtTokenService } from './services/jwt-token.service';
import { RedisService } from '../../common/redis/redis.service';
import { randomUUID } from 'crypto';
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly otpService: OtpService,
    private readonly mailService: MailService,
    private readonly rediesService: RedisService,
  ) {}
  private generateTokens(user: any) {
    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role,
      refreshTokenVersion: user.refreshTokenVersion,
    };
    return {
      accessToken: this.jwtTokenService.generateAccessToken(payload),
      refreshToken: this.jwtTokenService.generateRefreshToken(payload),
    };
  }
  private async hashValue(value: string) {
    return bcrypt.hash(value, 10);
  }
  private async compareValue(value: string, hashValue: string) {
    return bcrypt.compare(value, hashValue);
  }
  /*async signUp(
  signUpDto: SignUpDto,
) {
  const {
    firstName,
    lastName,
    email,
    phone,
    password,
    gender,
    provider,
  } = signUpDto;

  if (
    provider === AuthProvider.LOCAL &&
    email &&
    (await this.userService.existsByEmail(email))
  ) {
    throw new BadRequestException(
      'Email already exists',
    );
  }

  if (
    provider === AuthProvider.LOCAL &&
    phone &&
    (await this.userService.existsByPhone(phone))
  ) {
    throw new BadRequestException(
      'Phone already exists',
    );
  }

  const hashedPassword =
    provider === AuthProvider.LOCAL
      ? await this.hashPassword(password!)
      : undefined;

  const user = await this.userService.create({
    firstName,
    lastName,
    email,
    phone,
    password: hashedPassword,
    gender,
    isEmailVerified:
      provider !== AuthProvider.LOCAL,

    providers: [
      {
        provider,
        providerId: undefined,
        email,
        linkedAt: new Date(),
      },
    ],
  });

  if (
    provider === AuthProvider.LOCAL &&
    email
  ) {
    const otp =
      await this.otpService.createOtp(
        email,
        OtpType.VERIFY_EMAIL,
      );

    await this.mailService.sendOtp(
      email,
      otp.code!,
    );
  }

  const tokens =
    this.generateTokens(user);

  return {
    message:
      provider === AuthProvider.LOCAL
        ? 'Account created successfully. Please verify your email.'
        : 'Account created successfully.',

    user,

    ...tokens,
  };
}*/
  async signUp(signUpDto: SignUpDto) {
    const { firstName, lastName, email, phone, password, gender } = signUpDto;

    const provider = AuthProvider.LOCAL;

    if (email && (await this.userService.existsByEmail(email))) {
      throw new BadRequestException('Email already exists');
    }

    if (phone && (await this.userService.existsByPhone(phone))) {
      throw new BadRequestException('Phone already exists');
    }

    const hashedPassword = await this.hashValue(password!);

    const user = await this.userService.create({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      gender,
      isEmailVerified: false,

      providers: [
        {
          provider: AuthProvider.LOCAL,
          providerId: undefined,
          email,
          linkedAt: new Date(),
        },
      ],
    });

    if (email) {
      const otp = await this.otpService.createOtp(email, OtpType.VERIFY_EMAIL);

      await this.mailService.sendOtp(email, otp.code!);
    }

    const tokens = this.generateTokens(user);

    return {
      message: 'Account created successfully. Please verify your email.',
    };
  }
  async verifyEmail(verifyEmailDto: VerifyEmailDto) {
    const { email, code } = verifyEmailDto;

    const user = await this.userService.findByEmail(email!.toLowerCase());

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    await this.otpService.verifyOtp(email!, code!);

    await this.userService.updateById(user._id.toString(), {
      isEmailVerified: true,
    });

    await this.mailService.sendWelcomeEmail(user.email!, user.firstName!);

    const tokens = this.generateTokens(user);

    return {
      message: 'Email verified successfully',

      user: {
        ...user.toObject(),
        isEmailVerified: true,
      },

      ...tokens,
    };
  }
  async login(loginDto: LoginDto) {
    const { emailOrPhone, password } = loginDto;

    let user;

    if (emailOrPhone!.includes('@')) {
      user = await this.userService.findByEmail(emailOrPhone!.toLowerCase(), {
        select: '+password',
      });
    } else {
      user = await this.userService.findByPhone(emailOrPhone!, {
        select: '+password',
      });
    }

    console.log('USER:', user);
    console.log('PASSWORD:', user?.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException(
        'Account is inactive. Please activate your account first',
      );
    }

    if (!user.password) {
      throw new UnauthorizedException('This account uses social login');
    }

    const isPasswordValid = await this.compareValue(password!, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isEmailVerified) {
      throw new UnauthorizedException('Please verify your email first');
    }

    await this.userService.updateLastLogin(user._id.toString());

    const tokens = this.generateTokens(user);

    const refreshTokenHash = await this.hashValue(tokens.refreshToken);
    await this.userService.updateById(user._id.toString(), {
      refreshTokenHash,
    });
    return {
      message: 'Login successful',

      ...tokens,
    };
  }
  async googleLogin(user: any) {
    if (!user) {
      throw new UnauthorizedException('Google authentication failed');
    }

    let existingUser = await this.userService.findByProvider(
      AuthProvider.GOOGLE,
      user.providerId,
    );

    // User exists by email but Google provider is not linked yet
    if (!existingUser && user.email) {
      existingUser = await this.userService.findByEmail(
        user.email.toLowerCase(),
      );

      if (existingUser) {
        await this.userService.linkProvider(existingUser._id.toString(), {
          provider: AuthProvider.GOOGLE,
          providerId: user.providerId,
          email: user.email,
          linkedAt: new Date(),
        });

        existingUser = await this.userService.findById(
          existingUser._id.toString(),
        );
      }
    }

    // Create new Google user
    if (!existingUser) {
      existingUser = await this.userService.create({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email?.toLowerCase(),
        image: user.image,
        isEmailVerified: true,
        providers: [
          {
            provider: AuthProvider.GOOGLE,
            providerId: user.providerId,
            email: user.email,
            linkedAt: new Date(),
          },
        ],
      });
    }

    await this.userService.updateLastLogin(existingUser._id.toString());

    // Generate Access + Refresh Tokens
    const tokens = this.generateTokens(existingUser);

    // Hash Refresh Token before storing it
    const refreshTokenHash = await this.hashValue(tokens.refreshToken);

    // Store Refresh Token Hash in database
    await this.userService.updateById(existingUser._id.toString(), {
      refreshTokenHash,
    });

    return {
      message: 'Google login successful',

      user: existingUser,

      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }
  /*async googleLogin(user: any) {
    if (!user) {
      throw new UnauthorizedException('Google authentication failed');
    }

    let existingUser = await this.userService.findByProvider(
      AuthProvider.GOOGLE,
      user.providerId,
    );

    if (!existingUser && user.email) {
      existingUser = await this.userService.findByEmail(
        user.email.toLowerCase(),
      );

      if (existingUser) {
        await this.userService.linkProvider(existingUser._id.toString(), {
          provider: AuthProvider.GOOGLE,
          providerId: user.providerId,
          email: user.email,
          linkedAt: new Date(),
        });

        existingUser = await this.userService.findById(
          existingUser._id.toString(),
        );
      }
    }

    if (!existingUser) {
      existingUser = await this.userService.create({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email?.toLowerCase(),
        image: user.image,
        isEmailVerified: true,
        providers: [
          {
            provider: AuthProvider.GOOGLE,
            providerId: user.providerId,
            email: user.email,
            linkedAt: new Date(),
          },
        ],
      });
    }

    await this.userService.updateLastLogin(existingUser._id.toString());

    const tokens = this.generateTokens(existingUser);

    const refreshTokenHash = await this.hashValue(tokens.refreshToken);
    await this.userService.updateById(user._id.toString(), {
      refreshTokenHash,
    });
    return {
      message: 'Google login successful',

      user: existingUser,

      ...tokens,
    };
  }*/
  async facebookLogin(user: any) {
    if (!user) {
      throw new UnauthorizedException('Facebook authentication failed');
    }

    let existingUser = await this.userService.findByProvider(
      AuthProvider.FACEBOOK,
      user.providerId,
    );

    if (!existingUser && user.email) {
      existingUser = await this.userService.findByEmail(
        user.email.toLowerCase(),
      );

      if (existingUser) {
        await this.userService.linkProvider(existingUser._id.toString(), {
          provider: AuthProvider.FACEBOOK,
          providerId: user.providerId,
          email: user.email,
          linkedAt: new Date(),
        });

        existingUser = await this.userService.findById(
          existingUser._id.toString(),
        );
      }
    }

    if (!existingUser) {
      existingUser = await this.userService.create({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email?.toLowerCase(),
        image: user.image,
        isEmailVerified: true,
        providers: [
          {
            provider: AuthProvider.FACEBOOK,
            providerId: user.providerId,
            email: user.email,
            linkedAt: new Date(),
          },
        ],
      });
    }

    await this.userService.updateLastLogin(existingUser._id.toString());

    const tokens = this.generateTokens(existingUser);

    return {
      message: 'Facebook login successful',

      user: existingUser,

      ...tokens,
    };
  }
  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;
    console.log('REFRESH TOKEN RECEIVED:', !!refreshToken);
    let payload: any;

    try {
      payload = this.jwtTokenService.verifyRefreshToken(refreshToken);
      console.log('REFRESH PAYLOAD:', payload);
    } catch (error) {
      console.log('VERIFY ERROR:', error);
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userService.findById(payload.sub, {
      select: '+refreshTokenHash',
    });
    console.log('REFRESH USER:', user);
    console.log('REFRESH HASH:', user?.refreshTokenHash);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isRefreshTokenValid = await this.compareValue(
      refreshToken,
      user.refreshTokenHash,
    );
    console.log('REFRESH TOKEN VALID:', isRefreshTokenValid);
    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.refreshTokenVersion !== user.refreshTokenVersion) {
      throw new UnauthorizedException('Refresh token has expired');
    }

    // Generate new Access + Refresh Tokens
    const tokens = this.generateTokens(user);

    // Hash the NEW Refresh Token
    const refreshTokenHash = await this.hashValue(tokens.refreshToken);

    // Replace old hash with new hash
    await this.userService.updateById(user._id.toString(), {
      refreshTokenHash,
    });

    return {
      message: 'Token refreshed successfully',

      ...tokens,
    };
  }
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;

    const user = await this.userService.findByEmail(email, {
      select: '+password',
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Must have LOCAL provider
    const isLocalUser = user.providers?.some(
      (provider) => provider.provider === AuthProvider.LOCAL,
    );

    if (!isLocalUser) {
      throw new BadRequestException('This account uses social login');
    }

    // Must have a password
    if (!user.password) {
      throw new BadRequestException('This account does not have a password');
    }

    // Email must be verified
    if (!user.isEmailVerified) {
      throw new BadRequestException('Please verify your email first');
    }
    const otp = await this.otpService.createOtp(email, OtpType.FORGOT_PASSWORD);

    await this.mailService.sendResetPasswordOtp(email, otp.code!);

    return {
      message: 'Password reset OTP has been sent successfully.',
    };
  }
  async verifyForgotPasswordOtp(email: string, code: string) {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await this.userService.findByEmail(normalizedEmail);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (!user.isEmailVerified) {
      throw new BadRequestException('Please verify your email first');
    }

    await this.otpService.verifyOtp(normalizedEmail, code);

    const resetToken = this.jwtTokenService.generatePasswordResetToken({
      sub: user._id.toString(),
      email: normalizedEmail,
    });

    return {
      message: 'OTP verified successfully',
      resetToken,
    };
  }
  /*async verifyForgotPasswordOtp(
  verifyForgotPasswordOtpDto:
    VerifyForgotPasswordOtpDto,
) {
  const { email, code } =
    verifyForgotPasswordOtpDto;

  const user =
    await this.userService.findByEmail(
      email,
      {
        select: '+password',
      },
    );

  if (!user) {
    throw new BadRequestException(
      'User not found',
    );
  }

  const isLocalUser =
    user.providers?.some(
      (provider) =>
        provider.provider ===
        AuthProvider.LOCAL,
    );

  if (!isLocalUser || !user.password) {
    throw new BadRequestException(
      'This account does not support password reset',
    );
  }

  if (!user.isEmailVerified) {
    throw new BadRequestException(
      'Please verify your email first',
    );
  }

  await this.otpService.verifyOtp(
    email,
    code,
    //OtpType.FORGOT_PASSWORD,
  );

  return {
    message:
      'OTP verified successfully',
  };
}*/
  /*async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;
    const user = await this.userService.findByEmail(email!.toLowerCase());
    if (!user) {
      throw new BadRequestException('User not found');
    }
    if (!user.isEmailVerified) {
      throw new BadRequestException('Please verify your email first');
    }
    const otp = await this.otpService.createOtp(
      email!,
      OtpType.FORGOT_PASSWORD,
    );
    await this.mailService.sendResetPasswordOtp(email!, otp.code!);
    return {
      message: 'Password reset OTP has been sent successfully.',
    };
  }*/
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { resetToken, password } = resetPasswordDto;

    let payload: {
      sub: string;
      email: string;
    };

    try {
      payload = this.jwtTokenService.verifyPasswordResetToken(resetToken);
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired password reset token',
      );
    }

    const user = await this.userService.findById(payload.sub);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.email!.toLowerCase() !== payload.email.toLowerCase()) {
      throw new UnauthorizedException('Invalid password reset token');
    }

    if (!user.isEmailVerified) {
      throw new BadRequestException('Please verify your email first');
    }

    const hashedPassword = await this.hashValue(password);

    await this.userService.updatePassword(user._id.toString(), hashedPassword);

    await this.userService.incrementRefreshTokenVersion(user._id.toString());

    return {
      message: 'Password has been reset successfully.',
    };
  }
  /* async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, code, password } = resetPasswordDto;

    const user = await this.userService.findByEmail(email!.toLowerCase());

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.otpService.verifyOtp(email!, code!);

    const hashedPassword = await this.hashValue(password!);

    await this.userService.updatePassword(user._id.toString(), hashedPassword);

    await this.userService.incrementRefreshTokenVersion(user._id.toString());

    return {
      message: 'Password has been reset successfully.',
    };
  }*/
  /*async refreshToken(
  refreshTokenDto: RefreshTokenDto,
) {
  const { refreshToken } = refreshTokenDto;

  let payload: any;

  try {
    payload =
      this.jwtTokenService.verifyRefreshToken(
        refreshToken,
      );
  } catch {
    throw new UnauthorizedException(
      'Invalid refresh token',
    );
  }

  const user = await this.userService.findById(
    payload.sub,
  );

  if (!user) {
    throw new UnauthorizedException(
      'User not found',
    );
  }

  if (
    payload.refreshTokenVersion !==
    user.refreshTokenVersion
  ) {
    throw new UnauthorizedException(
      'Refresh token has expired',
    );
  }

  const tokens =
    this.generateTokens(user);

  return {
    message:
      'Token refreshed successfully',

    ...tokens,
  };
}
async logout(userId: string) {
  const user = await this.userService.findById(
    userId,
  );

  if (!user) {
    throw new BadRequestException(
      'User not found',
    );
  }

  await this.userService.incrementRefreshTokenVersion(
    userId,
  );

  return {
    message: 'Logged out successfully',
  };
}
async changePassword(
  currentUser: any,
  changePasswordDto: ChangePasswordDto,
) {
  const {
    currentPassword,
    newPassword,
    confirmPassword,
  } = changePasswordDto;

  // Get email from JWT
  const email = currentUser.email;

  if (!email) {
    throw new UnauthorizedException(
      'Invalid authentication token',
    );
  }

  // Get user from database
  // findByEmail already selects password in your repository
  const user = await this.userService.findByEmail(
    email.toLowerCase(),
  );

  if (!user) {
    throw new UnauthorizedException(
      'User not found',
    );
  }

  // Social accounts may not have a password
  if (!user.password) {
    throw new BadRequestException(
      'This account does not have a password',
    );
  }

  // Check current password
  const isCurrentPasswordValid =
    await this.comparePassword(
      currentPassword,
      user.password,
    );

  if (!isCurrentPasswordValid) {
    throw new UnauthorizedException(
      'Current password is incorrect',
    );
  }

  // Check new password confirmation
  if (newPassword !== confirmPassword) {
    throw new BadRequestException(
      'New password and confirm password do not match',
    );
  }

  // Prevent using the same password
  const isSamePassword =
    await this.comparePassword(
      newPassword,
      user.password,
    );

  if (isSamePassword) {
    throw new BadRequestException(
      'New password must be different from current password',
    );
  }

  // Hash new password
  const hashedPassword =
    await this.hashValue(newPassword);

  // Update password
  await this.userService.updatePassword(
    user._id.toString(),
    hashedPassword,
  );

  // Invalidate old refresh tokens
  await this.userService.incrementRefreshTokenVersion(
    user._id.toString(),
  );

  return {
    message: 'Password changed successfully',
  };
}*/

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    const { currentPassword, newPassword } = changePasswordDto;

    const user = await this.userService.findById(userId, {
      select: '+password',
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.password) {
      throw new BadRequestException('This account does not have a password');
    }

    // Check current password
    const isCurrentPasswordValid = await this.compareValue(
      currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Prevent using the same password
    const isSamePassword = await this.compareValue(newPassword, user.password);

    if (isSamePassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    // Hash new password
    const hashedPassword = await this.hashValue(newPassword);

    // Update password
    await this.userService.updatePassword(userId, hashedPassword);

    // Invalidate old refresh tokens
    await this.userService.incrementRefreshTokenVersion(userId);

    return {
      message: 'Password changed successfully',
    };
  }
  async logout(user: any) {
    if (!user?.jti || !user?.exp || !user?.sub) {
      throw new UnauthorizedException('Invalid access token');
    }

    const expiresIn = user.exp - Math.floor(Date.now() / 1000);

    if (expiresIn <= 0) {
      return {
        message: 'Access token already expired',
      };
    }

    // Revoke current Access Token
    await this.rediesService.blacklistAccessToken(user.jti, expiresIn);

    // Revoke Refresh Tokens
    await this.userService.updateById(user.sub, {
      $inc: {
        refreshTokenVersion: 1,
      },
    });

    return {
      message: 'Logged out successfully',
    };
  }
  /*async logout(user: any) {
  if (!user?.jti || !user?.exp) {
    throw new UnauthorizedException(
      'Invalid access token',
    );
  }

  const expiresIn =
    user.exp -
    Math.floor(Date.now() / 1000);

  if (expiresIn <= 0) {
    return {
      message: 'Access token already expired',
    };
  }

  await this.rediesService.blacklistAccessToken(
    user.jti,
    expiresIn,
  );

  return {
    message: 'Logged out successfully',
  };
}*/
  async revokeAllSessions(userId: string) {
    const revokedAt = Math.floor(Date.now() / 1000);

    await this.rediesService.setUserSessionsRevokedAt(userId, revokedAt);

    await this.userService.updateById(userId, {
      $inc: {
        refreshTokenVersion: 1,
      },
    });

    return {
      message: 'All user sessions have been revoked successfully',
    };
  }
  async deactivateAccount(userId: string) {
    const user = await this.userService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.status === UserStatus.INACTIVE) {
      throw new BadRequestException('Account is already deactivated');
    }

    await this.userService.updateById(userId, {
      status: UserStatus.INACTIVE,
    });

    await this.revokeAllSessions(userId);

    return {
      message: 'Account deactivated successfully',
    };
  }
 async requestAccountActivation(
  reactivateAccountDto: ReactivateAccountDto,
) {
  const { email } = reactivateAccountDto;

  // 1. Check user exists
  const user = await this.userService.findByEmail(email);

  if (!user) {
    throw new BadRequestException(
      'User not found',
    );
  }

  // 2. Account must be INACTIVE
  if (user.status === UserStatus.ACTIVE) {
    throw new BadRequestException(
      'Account is already active',
    );
  }

  if (user.status !== UserStatus.INACTIVE) {
    throw new BadRequestException(
      'Account cannot be activated',
    );
  }

  // 3. Create OTP
  const otp = await this.otpService.createOtp(
    email,
    OtpType.REACTIVATE_ACCOUNT,
  );

  // 4. Send OTP
  await this.mailService.sendOtp(
    email,
    otp.code!,
  );

  return {
    message:
      'Activation OTP sent successfully',
  };
}
async activateAccount(
  verifyReactivateAccountDto: VerifyReactivateAccountDto,
) {
  const { email, code } =
    verifyReactivateAccountDto;

  // 1. Check user exists
  const user = await this.userService.findByEmail(email);

  if (!user) {
    throw new BadRequestException(
      'User not found',
    );
  }

  // 2. Account must be INACTIVE
  if (user.status === UserStatus.ACTIVE) {
    throw new BadRequestException(
      'Account is already active',
    );
  }

  if (user.status !== UserStatus.INACTIVE) {
    throw new BadRequestException(
      'Account cannot be activated',
    );
  }

  // 3. Verify OTP
  await this.otpService.verifyOtp(
    email,
    code,
  );

  // 4. Activate account
  await this.userService.updateById(
    user._id.toString(),
    {
      status: UserStatus.ACTIVE,
    },
  );

  return {
    message:
      'Account activated successfully',
  };
}
  async changeEmail(userId: string, changeEmailDto: ChangeEmailDto) {
    const { newEmail } = changeEmailDto;

    const normalizedEmail = newEmail.trim().toLowerCase();

    const user = await this.userService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.isDeleted) {
      throw new UnauthorizedException('Account has been deleted');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is not active');
    }

    // Same current email
    if (user.email?.toLowerCase() === normalizedEmail) {
      throw new BadRequestException('This is already your current email');
    }

    // Check if new email is already used
    const existingUser = await this.userService.findByEmail(normalizedEmail);

    if (existingUser && !existingUser.isDeleted) {
      throw new BadRequestException('Email is already in use');
    }

    // Create OTP for the new email
    const otp = await this.otpService.createOtp(
      normalizedEmail,
      OtpType.VERIFY_EMAIL,
    );

    // Send OTP to the new email
    await this.mailService.sendOtp(normalizedEmail, otp.code!);

    return {
      message: 'Verification OTP sent to the new email',
    };
  }
  async verifyChangeEmailOtp(
    userId: string,
    verifyChangeEmailOtpDto: VerifyChangeEmailOtpDto,
  ) {
    const { newEmail, code } = verifyChangeEmailOtpDto;

    const normalizedEmail = newEmail.trim().toLowerCase();

    const user = await this.userService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.isDeleted) {
      throw new UnauthorizedException('Account has been deleted');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is not active');
    }

    if (user.email?.toLowerCase() === normalizedEmail) {
      throw new BadRequestException('This is already your current email');
    }

    const existingUser = await this.userService.findByEmail(normalizedEmail);

    if (existingUser && !existingUser.isDeleted) {
      throw new BadRequestException('Email is already in use');
    }

    await this.otpService.verifyOtp(normalizedEmail, code);

    await this.userService.updateEmail(userId, normalizedEmail);

    return {
      message: 'Email changed successfully',
    };
  }
  async resendVerificationOtp(
    resendVerificationOtpDto: ResendVerificationOtpDto,
  ) {
    const { email } = resendVerificationOtpDto;

    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.userService.findByEmail(normalizedEmail);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.isDeleted) {
      throw new BadRequestException('Account has been deleted');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    const otp = await this.otpService.resendOtp(
      normalizedEmail,
      OtpType.VERIFY_EMAIL,
    );

    await this.mailService.sendOtp(normalizedEmail, otp.code!);

    return {
      message: 'Verification OTP sent successfully',
    };
  }
async deleteAccount(userId: string) {
  const user = await this.userService.findById(userId);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  if (user.isDeleted) {
    throw new BadRequestException(
      'Account is already deleted',
    );
  }

  // Soft delete account
  await this.userService.updateById(
    userId,
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
  );

  // Revoke all sessions
  await this.revokeAllSessions(userId);

  return {
    message:
      'Account deleted successfully',
  };
}
}

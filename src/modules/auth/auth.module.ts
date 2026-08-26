import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { UserModule } from '../user/user.module';

import { MailModule } from '../../common/mail/mail.module';

import { Otp, OtpSchema } from './otp.schema';
import { OtpRepository } from './otp.repository';
import { OtpService } from './otp.service';

import { GoogleStrategy } from './strategies/google.strategy';
import { FacebookStrategy } from './strategies/facebook.strategy';
import { JwtTokenService } from './services/jwt-token.service';
import { JwtStrategy } from './strategies/jwt.stratey';
import { PermissionsGuard } from './guards/permission.duard';
import { RedisModule } from '../../common/redis/redis.module';
@Module({
  imports: [
    ConfigModule,

    UserModule,

    MailModule,

    RedisModule,
    PassportModule.register({
      defaultStrategy: 'jwt',
    }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_ACCESS_EXPIRES_IN') as any,
        },
      }),
    }),

    MongooseModule.forFeature([
      {
        name: Otp.name,
        schema: OtpSchema,
      },
    ]),
  ],

  controllers: [AuthController],

  providers: [
    AuthService,

    PermissionsGuard,

    JwtTokenService,

    OtpRepository,
    OtpService,

    JwtStrategy,
    GoogleStrategy,
    FacebookStrategy,
  ],

  exports: [AuthService, JwtTokenService, OtpService],
})
export class AuthModule {}

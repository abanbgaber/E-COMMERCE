import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StringValue } from 'ms';

export const AuthModel = JwtModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],

  useFactory: (config: ConfigService) => ({
    secret: config.getOrThrow<string>('JWT_ACCESS_SECRET'),

    signOptions: {
      expiresIn: config.getOrThrow<StringValue>(
        'JWT_ACCESS_EXPIRES_IN',
      ),
    },
  }),
});
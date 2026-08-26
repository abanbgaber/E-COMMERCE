import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import {
  Profile,
  Strategy,
} from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(
  Strategy,
  'google',
) {
  constructor(
    private readonly configService: ConfigService,
  ) {
    super({
      clientID:
        configService.getOrThrow<string>(
          'GOOGLE_CLIENT_ID',
        ),

      clientSecret:
        configService.getOrThrow<string>(
          'GOOGLE_CLIENT_SECRET',
        ),

      callbackURL:
        configService.getOrThrow<string>(
          'GOOGLE_CALLBACK_URL',
        ),

      scope: ['email', 'profile'],
    });

    console.log(
      'Google Callback URL:',
      configService.getOrThrow<string>(
        'GOOGLE_CALLBACK_URL',
      ),
    );
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
  ) {
    const {
      id,
      name,
      emails,
      photos,
    } = profile;

    return {
      provider: 'GOOGLE',
      providerId: id,

      email: emails?.[0]?.value,

      firstName: name?.givenName,

      lastName: name?.familyName,

      picture: photos?.[0]?.value,

      accessToken,
    };
  }
}







/*import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(
  Strategy,
  'google',
) {
  constructor(
    private readonly configService: ConfigService,
  ) {
     console.log(
    configService.get('GOOGLE_CALLBACK_URL'),
  );
    super({
      clientID: configService.getOrThrow<string>(
        'GOOGLE_CLIENT_ID',
      ),

      clientSecret: configService.getOrThrow<string>(
        'GOOGLE_CLIENT_SECRET',
      ),

      callbackURL: configService.getOrThrow<string>(
        'GOOGLE_CALLBACK_URL',
      ),

      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<any> {
    const { id, name, emails, photos } = profile;

    const user = {
      provider: 'GOOGLE',
      providerId: id,

      email: emails?.[0]?.value,

      firstName: name?.givenName,

      lastName: name?.familyName,

      picture: photos?.[0]?.value,

      accessToken,
    };

    done(null, user);
  }
}*/
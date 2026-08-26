import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-facebook';
import { AuthProvider } from '../../../common/enums/user.enums';

@Injectable()
export class FacebookStrategy extends PassportStrategy(
  Strategy,
  'facebook',
) {
  constructor(
    private readonly configService: ConfigService,
  ) {
    super({
      clientID: configService.getOrThrow<string>(
        'FACEBOOK_APP_ID',
      ),

      clientSecret: configService.getOrThrow<string>(
        'FACEBOOK_APP_SECRET',
      ),

      callbackURL: configService.getOrThrow<string>(
        'FACEBOOK_CALLBACK_URL',
      ),

      profileFields: [
        'id',
        'emails',
        'name',
        'picture.type(large)',
      ],

      scope: ['email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
  ) {
    console.log('========== FACEBOOK PROFILE ==========');
    console.log(profile);
    console.log('Emails:', profile.emails);
    console.log('======================================');

    return {
      provider: AuthProvider.FACEBOOK,

      providerId: profile.id,

      email: profile.emails?.[0]?.value,

      firstName: profile.name?.givenName,

      lastName: profile.name?.familyName,

      picture: profile.photos?.[0]?.value,

      accessToken,
    };
  }
}
/*import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-facebook';
import { AuthProvider } from '../../../common/enums/user.enums';

//import { AuthProvider } from 'src/common/enums/user.enums';

@Injectable()
export class FacebookStrategy extends PassportStrategy(
  Strategy,
  'facebook',
) {
  constructor(
    private readonly configService: ConfigService,
  ) {
    super({
      clientID: configService.getOrThrow<string>(
        'FACEBOOK_APP_ID',
      ),

      clientSecret: configService.getOrThrow<string>(
        'FACEBOOK_APP_SECRET',
      ),

      callbackURL: configService.getOrThrow<string>(
        'FACEBOOK_CALLBACK_URL',
      ),

      profileFields: [
        'id',
        'emails',
        'name',
        'picture.type(large)',
      ],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
  ) {
    return {
      provider: AuthProvider.FACEBOOK,

      providerId: profile.id,

      email: profile.emails?.[0]?.value,

      firstName: profile.name?.givenName,

      lastName: profile.name?.familyName,

      picture: profile.photos?.[0]?.value,

      accessToken,
    };
  }
}*/
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { RedisService } from '../../../common/redis/redis.service';



@Injectable()
export class JwtStrategy extends PassportStrategy(
  Strategy,
) {
  constructor(
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
  ) {
    super({
      jwtFromRequest:
        ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey:
        configService.getOrThrow<string>(
          'JWT_ACCESS_SECRET',
        ),
    });
  }
async validate(payload: any) {
  if (!payload.jti || !payload.sub || !payload.iat) {
    throw new UnauthorizedException(
      'Invalid access token',
    );
  }

  // 1. Check current Access Token blacklist
  const isBlacklisted =
    await this.redisService.isAccessTokenBlacklisted(
      payload.jti,
    );

  if (isBlacklisted) {
    throw new UnauthorizedException(
      'Access token has been revoked',
    );
  }

  // 2. Check if all user sessions were revoked
  const revokedAt =
    await this.redisService.getUserSessionsRevokedAt(
      payload.sub,
    );

  if (
    revokedAt !== null &&
    payload.iat < revokedAt
  ) {
    throw new UnauthorizedException(
      'All user sessions have been revoked',
    );
  }

  return payload;
}
  /*async validate(payload: any) {
    // Access Token must have a jti
    if (!payload.jti) {
      throw new UnauthorizedException(
        'Invalid access token',
      );
    }

    const isBlacklisted =
      await this.redisService.isAccessTokenBlacklisted(
        payload.jti,
      );

    if (isBlacklisted) {
      throw new UnauthorizedException(
        'Access token has been revoked',
      );
    }

    return payload;
  }*/
}


/*import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey: configService.getOrThrow<string>(
        'JWT_ACCESS_SECRET',
      ),
    });
  }

  async validate(payload: any) {
    return payload;
  }
}*/
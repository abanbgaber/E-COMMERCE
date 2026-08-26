import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto'

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  generateAccessToken(payload: Record<string, any>): string {
    return this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>(
        'JWT_ACCESS_SECRET',
      ),
      expiresIn: this.configService.getOrThrow<string>(
        'JWT_ACCESS_EXPIRES_IN',
      ) as any,
      jwtid: crypto.randomUUID(),
    });
  }

  generateRefreshToken(payload: Record<string, any>): string {
    return this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>(
        'JWT_REFRESH_SECRET',
      ),
      expiresIn: this.configService.getOrThrow<string>(
        'JWT_REFRESH_EXPIRES_IN',
      ) as any,
    });
  }

generatePasswordResetToken(payload: {
  sub: string;
  email: string;
}) {
  return this.jwtService.sign(payload, {
    secret: this.configService.getOrThrow<string>(
      'JWT_ACCESS_SECRET',
    ),
    expiresIn: '10m',
  });
}

verifyPasswordResetToken(token: string) {
  return this.jwtService.verify(token, {
    secret: this.configService.getOrThrow<string>(
      'JWT_ACCESS_SECRET',
    ),
  });
}


  verifyAccessToken(token: string) {
    return this.jwtService.verify(token, {
      secret: this.configService.getOrThrow<string>(
        'JWT_ACCESS_SECRET',
      ),
    });
  }

  verifyRefreshToken(token: string) {
    return this.jwtService.verify(token, {
      secret: this.configService.getOrThrow<string>(
        'JWT_REFRESH_SECRET',
      ),
    });
  }

  decodeToken(token: string) {
    return this.jwtService.decode(token);
  }
}
import {
  Inject,
  Injectable,
} from '@nestjs/common';

import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constant';

@Injectable()
export class RedisService {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {}

  async set(
    key: string,
    value: string,
    ttl?: number,
  ): Promise<'OK' | null> {
    if (ttl) {
      return this.redis.set(
        key,
        value,
        'EX',
        ttl,
      );
    }

    return this.redis.set(
      key,
      value,
    );
  }

  async get(
    key: string,
  ): Promise<string | null> {
    return this.redis.get(key);
  }

  async delete(
    key: string,
  ): Promise<number> {
    return this.redis.del(key);
  }

  async exists(
    key: string,
  ): Promise<boolean> {
    const result =
      await this.redis.exists(key);

    return result === 1;
  }

  async expire(
    key: string,
    seconds: number,
  ): Promise<number> {
    return this.redis.expire(
      key,
      seconds,
    );
  }

  async ping(): Promise<string> {
    return this.redis.ping();
  }

  async isAccessTokenBlacklisted(
    jti: string,
  ): Promise<boolean> {
    const key = `blacklist:access:${jti}`;

    return this.exists(key);
  }

  async blacklistAccessToken(
    jti: string,
    expiresIn: number,
  ): Promise<string | null> {
    const key = `blacklist:access:${jti}`;

    return this.set(
      key,
      'revoked',
      expiresIn,
    );
  }
  async setUserSessionsRevokedAt(
  userId: string,
  timestamp: number,
): Promise<'OK' | null> {
  const key = `auth:revoke-all:${userId}`;

  return this.set(
    key,
    timestamp.toString(),
  );
}

async getUserSessionsRevokedAt(
  userId: string,
): Promise<number | null> {
  const key = `auth:revoke-all:${userId}`;

  const value = await this.get(key);

  return value ? Number(value) : null;
}
async deleteByPattern(
  pattern: string,
): Promise<number> {
  const keys = await this.redis.keys(
    pattern,
  );

  if (!keys.length) {
    return 0;
  }

  return this.redis.del(...keys);
}
}


/*import {
  Inject,
  Injectable,
} from '@nestjs/common';

import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constant';

@Injectable()
export class RedisService {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {}

  async set(
    key: string,
    value: string,
    ttl?: number,
  ): Promise<'OK' | null> {
    if (ttl) {
      return this.redis.set(
        key,
        value,
        'EX',
        ttl,
      );
    }

    return this.redis.set(
      key,
      value,
    );
  }

  async get(
    key: string,
  ): Promise<string | null> {
    return this.redis.get(key);
  }

  async delete(
    key: string,
  ): Promise<number> {
    return this.redis.del(key);
  }

  async exists(
    key: string,
  ): Promise<boolean> {
    const result =
      await this.redis.exists(key);

    return result === 1;
  }

  async expire(
    key: string,
    seconds: number,
  ): Promise<number> {
    return this.redis.expire(
      key,
      seconds,
    );
  }
  async ping(): Promise<string> {
  return this.redis.ping();
}


}*/
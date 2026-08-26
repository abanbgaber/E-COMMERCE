import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';



@Injectable()
export class CacheService {
  private readonly defaultTtl = 20;

  constructor(
    private readonly redisService: RedisService,
  ) {}

  async set<T>(
    key: string,
    value: T,
    ttl = this.defaultTtl,
  ): Promise<void> {
    await this.redisService.set(
      key,
      JSON.stringify(value),
      ttl,
    );
  }

  async get<T>(
    key: string,
  ): Promise<T | null> {
    const value =
      await this.redisService.get(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value) as T;
  }

  async delete(
    key: string,
  ): Promise<void> {
    await this.redisService.delete(key);
  }

  async exists(
    key: string,
  ): Promise<boolean> {
    return this.redisService.exists(key);
  }

  async deleteByPattern(
  pattern: string,
): Promise<number> {
  return this.redisService.deleteByPattern(
    pattern,
  );
}
}
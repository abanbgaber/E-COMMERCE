/*import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { RedisService } from './common/redis/redis.service';
import { Public } from './common/decorators/bublic.decorator';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly redisService: RedisService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('redis/ping')
  @Public()
  async pingRedis() {
    return {
      message: 'Redis connection successful',
      result: await this.redisService.ping(),
    };
  }
  @Get('redis/set')
   @Public()
async setRedis() {
  const result = await this.redisService.set(
    'test:user',
    'Abanoub',
  );

  return {
    result,
  };
}

@Get('redis/get')
 @Public()
async getRedis() {
  const result = await this.redisService.get(
    'test:user',
  );

  return {
    result,
  };
}

@Get('redis/delete')
 @Public()
async deleteRedis() {
  const result = await this.redisService.delete(
    'test:user',
  );

  return {
    result,
  };
}
 @Get('redis/ttl')
  @Public()
async testRedisTtl() {
  await this.redisService.set(
    'test:ttl',
    'Hello Redis',
    10,
  );

  return {
    message: 'Key created',
    ttl: 10,
  };
}
}*/


import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}
  

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

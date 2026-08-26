import {
  DynamicModule,
  Module,
} from '@nestjs/common';

import { ConfigModule, ConfigService } from '@nestjs/config';


import { RedisProvider } from './redis.provider';
import { RedisService } from './redis.service';

import { RedisModuleOptions } from './redis.types';
import { REDIS_MODULE_OPTIONS } from './redis.constant';

@Module({})
export class RedisModule {
  static forRootAsync(): DynamicModule {
    return {
      module: RedisModule,
      global:true,

      imports: [ConfigModule],

      providers: [
        {
          provide: REDIS_MODULE_OPTIONS,

          inject: [ConfigService],

          useFactory: (
            configService: ConfigService,
          ): RedisModuleOptions => ({
            host:
              configService.get<string>(
                'REDIS_HOST',
              ) ?? '127.0.0.1',

            port:
              configService.get<number>(
                'REDIS_PORT',
              ) ?? 6379,

            password:
              configService.get<string>(
                'REDIS_PASSWORD',
              ),
          }),
        },

        RedisProvider,
        RedisService,
      ],

      exports: [
        RedisService,
      ],
    };
  }
}



/*import { Module } from '@nestjs/common';

import { RedisProvider } from './redis.provider';
import { RedisService } from './redis.service'
@Module({
  providers: [RedisProvider,RedisService],
  exports: [RedisProvider,RedisService],
})
export class RedisModule {}*/
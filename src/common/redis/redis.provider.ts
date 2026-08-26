import { Provider } from '@nestjs/common';
import Redis from 'ioredis';

import { RedisModuleOptions } from './redis.types';
import { REDIS_CLIENT, REDIS_MODULE_OPTIONS } from './redis.constant';

export const RedisProvider: Provider = {
  provide: REDIS_CLIENT,

  inject: [REDIS_MODULE_OPTIONS],

  useFactory: (options: RedisModuleOptions) => {
    return new Redis({
      host: options.host,
      port: options.port,
      password: options.password,
    });
  },
};

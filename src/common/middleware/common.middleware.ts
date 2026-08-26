import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';

import {
  NextFunction,
  Request,
  Response,
} from 'express';

import { randomUUID } from 'crypto';

// =====================================================
// REQUEST ID MIDDLEWARE
// =====================================================

@Injectable()
export class RequestIdMiddleware
  implements NestMiddleware
{
  use(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    // =========================
    // GET EXISTING REQUEST ID
    // OR GENERATE NEW ONE
    // =========================

    const requestId =
      (req.headers['x-request-id'] as string) ||
      randomUUID();

    // =========================
    // ATTACH REQUEST ID
    // =========================

    req['requestId'] =
      requestId;

    // =========================
    // RETURN REQUEST ID
    // TO CLIENT
    // =========================

    res.setHeader(
      'X-Request-Id',
      requestId,
    );

    next();
  }
}

// =====================================================
// LOGGER MIDDLEWARE
// =====================================================

@Injectable()
export class LoggerMiddleware
  implements NestMiddleware
{
  use(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    // =========================
    // START TIMER
    // =========================

    const start =
      Date.now();

    // =========================
    // LISTEN FOR RESPONSE
    // =========================

    res.on('finish', () => {
      const duration =
        Date.now() - start;

      console.log(
        `[${req['requestId']}]  +
        ${req.method}  +
        ${req.originalUrl}  +
        ${res.statusCode}  +
        - ${duration}ms,`
      );
    });

    next();
  }
}



/*import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;

      console.log(
       ` [${req.method}] ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
      );
    });

    next();
  }
}

@Injectable()
export class RequestIdMiddleware
  implements NestMiddleware
{
  use(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const requestId =
      (req.headers['x-request-id'] as string) ||
      randomUUID();

    req['requestId'] = requestId;

    res.setHeader(
      'X-Request-Id',
      requestId,
    );

    next();
  }
}*/

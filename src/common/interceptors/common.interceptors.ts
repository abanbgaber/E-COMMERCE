import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        if (data === null || data === undefined) {
          return {
            success: true,
            data: null,
          };
        }

        if (
          typeof data === 'object' &&
          !Array.isArray(data) &&
          'success' in data
        ) {
          return data;
        }

        return {
          success: true,
          data,
        };
      }),
    );
  }
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();

    const request = context.switchToHttp().getRequest();

    const method = request.method;
    const url = request.originalUrl;

    const requestId = request['requestId'] ?? 'N/A';

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - start;

          const response = context.switchToHttp().getResponse();

          console.log(
            `[${requestId}]  +
              [${method}]  +
              ${url}  +
              ${response.statusCode}  +
              - ${duration}ms,`,
          );
        },

        error: (error) => {
          const duration = Date.now() - start;

          const statusCode = error?.status ?? error?.statusCode ?? 500;

          console.error(
            `[${requestId}]  +
              [${method}]  +
              ${url}  +
              ${statusCode}  +
              - ${duration}ms,`,
          );
        },
      }),
    );
  }
}

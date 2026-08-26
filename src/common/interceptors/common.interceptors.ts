import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

// =====================================================
// RESPONSE INTERCEPTOR
// =====================================================

@Injectable()
export class ResponseInterceptor
  implements NestInterceptor
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        // ==========================================
        // NULL / UNDEFINED RESPONSE
        // ==========================================

        if (data === null || data === undefined) {
          return {
            success: true,
            data: null,
          };
        }

        // ==========================================
        // ALREADY STANDARDIZED RESPONSE
        // ==========================================

        if (
          typeof data === 'object' &&
          !Array.isArray(data) &&
          'success' in data
        ) {
          return data;
        }

        // ==========================================
        // STANDARD RESPONSE
        // ==========================================

        return {
          success: true,
          data,
        };
      }),
    );
  }
}

// =====================================================
// LOGGING / EXECUTION TIME INTERCEPTOR
// =====================================================

@Injectable()
export class LoggingInterceptor
  implements NestInterceptor
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {
    const start = Date.now();

    const request =
      context.switchToHttp().getRequest();

    const method = request.method;
    const url = request.originalUrl;

    const requestId =
      request['requestId'] ?? 'N/A';

    return next.handle().pipe(
      tap({
        next: () => {
          const duration =
            Date.now() - start;

          const response =
            context.switchToHttp().getResponse();

          console.log(
            `[${requestId}]  +
              [${method}]  +
              ${url}  +
              ${response.statusCode}  +
              - ${duration}ms,`
          );
        },

        error: (error) => {
          const duration =
            Date.now() - start;

          const statusCode =
            error?.status ??
            error?.statusCode ??
            500;

          console.error(
            `[${requestId}]  +
              [${method}]  +
              ${url}  +
              ${statusCode}  +
              - ${duration}ms,`
          );
        },
      }),
    );
  }
}








/*import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

// ==========================================
// Response Interceptor
// ==========================================

@Injectable()
export class ResponseInterceptor
  implements NestInterceptor
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
      })),
    );
  }
}

// ==========================================
// Logging / Execution Time Interceptor
// ==========================================

@Injectable()
export class LoggingInterceptor
  implements NestInterceptor
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {
    const start = Date.now();

    const request =
      context.switchToHttp().getRequest();

    const method = request.method;
    const url = request.originalUrl;

    return next.handle().pipe(
      tap(() => {
        const duration =
          Date.now() - start;

        console.log(
         ` [${method}] ${url} - ${duration}ms`,
        );
      }),
    );
  }
}

// ==========================================
// Request ID Interceptor
// ==========================================

@Injectable()
export class RequestIdInterceptor
  implements NestInterceptor
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {
    const request =
      context.switchToHttp().getRequest();

    const response =
      context.switchToHttp().getResponse();

    const requestId =
      request.requestId;

    if (requestId) {
      response.setHeader(
        'X-Request-Id',
        requestId,
      );
    }

    return next.handle();
  }
}*/
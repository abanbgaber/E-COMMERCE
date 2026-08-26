import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();

    const response = context.getResponse<Response>();

    const request = context.getRequest<Request>();

    const requestId = request['requestId'] ?? null;

    const method = request.method;

    const path = request.originalUrl;

    const timestamp = new Date().toISOString();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();

      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const responseObject = exceptionResponse as {
          message?: string | string[];

          error?: string;
        };

        if (Array.isArray(responseObject.message)) {
          message = responseObject.message;
        } else if (typeof responseObject.message === 'string') {
          message = responseObject.message;
        }
      }

      if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
        console.error('========== HTTP SERVER ERROR ==========');

        console.error('REQUEST ID:', requestId);

        console.error('METHOD:', method);

        console.error('URL:', path);

        console.error('STATUS:', statusCode);

        console.error('MESSAGE:', message);

        console.error('=======================================');
      }
    } else if (exception instanceof Error) {
      console.error('========== INTERNAL SERVER ERROR ==========');

      console.error('REQUEST ID:', requestId);

      console.error('METHOD:', method);

      console.error('URL:', path);

      console.error('MESSAGE:', exception.message);

      console.error('STACK:', exception.stack);

      console.error('===========================================');
    } else {
      console.error('========== UNKNOWN ERROR ==========');

      console.error('REQUEST ID:', requestId);

      console.error('METHOD:', method);

      console.error('URL:', path);

      console.error('ERROR:', exception);

      console.error('===================================');
    }

    response.status(statusCode).json({
      success: false,

      statusCode,

      message,

      path,

      method,

      timestamp,

      requestId,
    });
  }
}

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ExceptionResponseBody {
  error?: string;
  message?: string | string[];
}

export interface ApiErrorResponse {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse = this.getExceptionResponse(exception);

    response.status(statusCode).json({
      statusCode,
      error: exceptionResponse.error ?? 'Internal Server Error',
      message: exceptionResponse.message ?? 'Internal server error',
      path: request.path,
      timestamp: new Date().toISOString(),
    } satisfies ApiErrorResponse);
  }

  private getExceptionResponse(exception: unknown): ExceptionResponseBody {
    if (!(exception instanceof HttpException)) {
      return {};
    }

    const response = exception.getResponse();
    return typeof response === 'string' ? { message: response } : response;
  }
}

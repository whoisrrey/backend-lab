import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RequestLoggingMiddleware.name);

  use(request: Request, response: Response, next: NextFunction): void {
    const startedAt = process.hrtime.bigint();

    response.on('finish', () => {
      const elapsedNanoseconds = process.hrtime.bigint() - startedAt;
      const elapsedMilliseconds = Number(elapsedNanoseconds) / 1_000_000;

      this.logger.log(
        `${request.method} ${request.path} ${response.statusCode} ${elapsedMilliseconds.toFixed(1)}ms`,
      );
    });

    next();
  }
}

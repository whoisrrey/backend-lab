import { Logger } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { RequestLoggingMiddleware } from './request-logging.middleware';

describe('RequestLoggingMiddleware', () => {
  it('logs request information after the response finishes', () => {
    const middleware = new RequestLoggingMiddleware();
    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const next = jest.fn() as NextFunction;
    const request = {
      method: 'GET',
      path: '/api/posts',
    } as Request;
    let finishListener: () => void = () => undefined;
    const response = {
      statusCode: 200,
      on: jest.fn((event: string, listener: () => void) => {
        if (event === 'finish') {
          finishListener = listener;
        }
        return response;
      }),
    } as unknown as Response;

    middleware.use(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(logSpy).not.toHaveBeenCalled();

    finishListener();

    expect(logSpy).toHaveBeenCalledWith(
      expect.stringMatching(/^GET \/api\/posts 200 \d+\.\dms$/),
    );

    logSpy.mockRestore();
  });
});

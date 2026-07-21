import { CallHandler, ExecutionContext } from '@nestjs/common';
import { firstValueFrom, of } from 'rxjs';
import { ResponseInterceptor } from './response.interceptor';

describe('ResponseInterceptor', () => {
  it('wraps successful response data with a timestamp', async () => {
    const interceptor = new ResponseInterceptor<{ id: string }>();
    const next: CallHandler = {
      handle: () => of({ id: 'post-id' }),
    };

    const result = await firstValueFrom(
      interceptor.intercept({} as ExecutionContext, next),
    );

    expect(result).toEqual({
      data: { id: 'post-id' },
      timestamp: expect.any(String),
    });
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
  });
});

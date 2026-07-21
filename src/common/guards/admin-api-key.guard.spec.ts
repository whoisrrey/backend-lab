import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AdminApiKeyGuard } from './admin-api-key.guard';

describe('AdminApiKeyGuard', () => {
  const configuredApiKey = 'configured-admin-key';

  function createGuard(providedApiKey?: string) {
    const configService = {
      getOrThrow: jest.fn().mockReturnValue(configuredApiKey),
    } as unknown as ConfigService;
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          header: () => providedApiKey,
        }),
      }),
    } as ExecutionContext;

    return { guard: new AdminApiKeyGuard(configService), context };
  }

  it('allows a request with the configured API key', () => {
    const { guard, context } = createGuard(configuredApiKey);

    expect(guard.canActivate(context)).toBe(true);
  });

  it.each([undefined, 'wrong-key'])(
    'rejects a request with an invalid API key: %s',
    (providedApiKey) => {
      const { guard, context } = createGuard(providedApiKey);

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    },
  );
});

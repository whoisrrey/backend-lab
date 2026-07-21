import { validateEnvironment } from './env.validation';

describe('validateEnvironment', () => {
  it('uses development defaults', () => {
    expect(validateEnvironment({})).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3000,
    });
  });

  it('converts a valid port string to a number', () => {
    expect(
      validateEnvironment({ NODE_ENV: 'production', PORT: '8080' }),
    ).toMatchObject({
      NODE_ENV: 'production',
      PORT: 8080,
    });
  });

  it('rejects an unsupported NODE_ENV', () => {
    expect(() => validateEnvironment({ NODE_ENV: 'local' })).toThrow(
      'NODE_ENV must be one of: development, test, production',
    );
  });

  it.each(['not-a-number', 0, 65536, 3000.5])(
    'rejects invalid PORT: %s',
    (port) => {
      expect(() => validateEnvironment({ PORT: port })).toThrow(
        'PORT must be an integer between 1 and 65535',
      );
    },
  );

  it('accepts a custom admin API key', () => {
    expect(
      validateEnvironment({ ADMIN_API_KEY: 'custom-admin-key-1234' }),
    ).toMatchObject({ ADMIN_API_KEY: 'custom-admin-key-1234' });
  });

  it('rejects an admin API key shorter than 16 characters', () => {
    expect(() => validateEnvironment({ ADMIN_API_KEY: 'short' })).toThrow(
      'ADMIN_API_KEY must contain at least 16 characters',
    );
  });
});

const NODE_ENVIRONMENTS = ['development', 'test', 'production'] as const;

type NodeEnvironment = (typeof NODE_ENVIRONMENTS)[number];

export interface EnvironmentVariables extends Record<string, unknown> {
  NODE_ENV: NodeEnvironment;
  PORT: number;
  ADMIN_API_KEY: string;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const nodeEnvironment = config.NODE_ENV ?? 'development';
  const port = Number(config.PORT ?? 3000);
  const adminApiKey = config.ADMIN_API_KEY ?? 'local-admin-key-1234';

  if (
    typeof nodeEnvironment !== 'string' ||
    !NODE_ENVIRONMENTS.includes(nodeEnvironment as NodeEnvironment)
  ) {
    throw new Error(
      `NODE_ENV must be one of: ${NODE_ENVIRONMENTS.join(', ')}`,
    );
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  if (typeof adminApiKey !== 'string' || adminApiKey.length < 16) {
    throw new Error('ADMIN_API_KEY must contain at least 16 characters');
  }

  return {
    ...config,
    NODE_ENV: nodeEnvironment as NodeEnvironment,
    PORT: port,
    ADMIN_API_KEY: adminApiKey,
  };
}

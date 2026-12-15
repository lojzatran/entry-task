import {z} from 'zod';

/** Environment variables as the process receives them, validated once at startup. */
const environmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8000),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgres:// URL'),
  SESSION_SECRET: z.string().min(32),
  COOKIE_SECURE: z.stringbool().default(false),
  TODO_KEY_PREFIX: z.string().regex(/^[A-Z]{1,10}$/, 'must be 1-10 uppercase letters'),
  TODO_KEY_DIGITS: z.coerce.number().int().min(1).max(12),
});

/** Typed application configuration; also the DI token it is injected by. */
export abstract class AppConfig {
  abstract readonly port: number;
  abstract readonly databaseUrl: string;
  abstract readonly session: {readonly secret: string; readonly cookieSecure: boolean};
  abstract readonly todoKey: {readonly prefix: string; readonly digits: number};
}

export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const result = environmentSchema.safeParse(env);
  if (!result.success) {
    // Issue messages describe the rule, never the rejected value, so secrets stay out of logs.
    const details = result.error.issues
      .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  const parsed = result.data;
  return {
    port: parsed.PORT,
    databaseUrl: parsed.DATABASE_URL,
    session: {secret: parsed.SESSION_SECRET, cookieSecure: parsed.COOKIE_SECURE},
    todoKey: {prefix: parsed.TODO_KEY_PREFIX, digits: parsed.TODO_KEY_DIGITS},
  };
}

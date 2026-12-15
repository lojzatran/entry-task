import {plainToInstance} from 'class-transformer';
import {IsIn, IsInt, IsString, Matches, Max, Min, MinLength, validateSync} from 'class-validator';

/** Environment variables as the process receives them, validated once at startup. */
class Environment {
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 8000;

  @Matches(/^postgres(ql)?:\/\//, {message: 'DATABASE_URL must be a postgres:// URL'})
  DATABASE_URL: string;

  @IsString()
  @MinLength(32)
  SESSION_SECRET: string;

  @IsIn(['true', 'false'])
  COOKIE_SECURE: string = 'false';

  @Matches(/^[A-Z]{1,10}$/, {message: 'TODO_KEY_PREFIX must be 1-10 uppercase letters'})
  TODO_KEY_PREFIX: string;

  @IsInt()
  @Min(1)
  @Max(12)
  TODO_KEY_DIGITS: number;
}

/** Typed application configuration; also the DI token it is injected by. */
export abstract class AppConfig {
  abstract readonly port: number;
  abstract readonly databaseUrl: string;
  abstract readonly session: {readonly secret: string; readonly cookieSecure: boolean};
  abstract readonly todoKey: {readonly prefix: string; readonly digits: number};
}

export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const parsed = plainToInstance(Environment, env, {enableImplicitConversion: true});
  const errors = validateSync(parsed);
  if (errors.length > 0) {
    const details = errors
      .map((error) => `  ${error.property}: ${Object.values(error.constraints ?? {}).join(', ')}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  return {
    port: parsed.PORT,
    databaseUrl: parsed.DATABASE_URL,
    session: {secret: parsed.SESSION_SECRET, cookieSecure: parsed.COOKIE_SECURE === 'true'},
    todoKey: {prefix: parsed.TODO_KEY_PREFIX, digits: parsed.TODO_KEY_DIGITS},
  };
}

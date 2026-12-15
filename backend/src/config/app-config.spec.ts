import {loadConfig} from './app-config.js';

const validEnv = {
  DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
  SESSION_SECRET: 'x'.repeat(32),
  TODO_KEY_PREFIX: 'ZEN',
  TODO_KEY_DIGITS: '5',
};

describe('loadConfig', () => {
  it('maps a valid environment to typed config with defaults', () => {
    expect(loadConfig(validEnv)).toEqual({
      port: 8000,
      databaseUrl: 'postgres://user:pass@localhost:5432/db',
      session: {secret: 'x'.repeat(32), cookieSecure: false},
      todoKey: {prefix: 'ZEN', digits: 5},
    });
  });

  it('parses numbers and booleans from strings', () => {
    const config = loadConfig({...validEnv, PORT: '3000', COOKIE_SECURE: 'true'});

    expect(config.port).toBe(3000);
    expect(config.session.cookieSecure).toBe(true);
  });

  it('lists every invalid variable without echoing secrets', () => {
    const run = () =>
      loadConfig({
        ...validEnv,
        SESSION_SECRET: 'short',
        TODO_KEY_PREFIX: 'zen',
        TODO_KEY_DIGITS: '',
      });

    expect(run).toThrow(/SESSION_SECRET/);
    expect(run).toThrow(/TODO_KEY_PREFIX/);
    expect(run).toThrow(/TODO_KEY_DIGITS/);
    expect(run).not.toThrow(/short/);
  });

  it('rejects a missing database URL', () => {
    const {DATABASE_URL: _omitted, ...env} = validEnv;

    expect(() => loadConfig(env)).toThrow(/DATABASE_URL/);
  });
});

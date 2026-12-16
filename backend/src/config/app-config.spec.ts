import {loadConfig} from './app-config.js';

describe('loadConfig', () => {
  it('lists every invalid variable without echoing its value', () => {
    const run = () =>
      loadConfig({
        DATABASE_URL: 'mysql://user:hunter2@localhost/db',
        TODO_KEY_PREFIX: 'zen',
        TODO_KEY_DIGITS: '',
      });

    expect(run).toThrow(/DATABASE_URL/);
    expect(run).toThrow(/TODO_KEY_PREFIX/);
    expect(run).toThrow(/TODO_KEY_DIGITS/);
    expect(run).not.toThrow(/hunter2/);
  });

  it('defaults the port and the todo key format to ZEN with 5 digits', () => {
    const config = loadConfig({DATABASE_URL: 'postgres://user@localhost/db'});

    expect(config.port).toBe(8000);
    expect(config.todoKey).toEqual({prefix: 'ZEN', digits: 5});
  });
});

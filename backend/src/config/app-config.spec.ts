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
});

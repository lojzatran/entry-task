import {formatTodoKey, KeySpaceExhaustedError} from './todo-key.js';

describe('formatTodoKey', () => {
  it('pads the number with zeros to the configured digits', () => {
    expect(formatTodoKey('ZEN', 5, 1)).toBe('ZEN00001');
    expect(formatTodoKey('ZEN', 5, 42)).toBe('ZEN00042');
  });

  it('uses the last number that fits', () => {
    expect(formatTodoKey('ZEN', 5, 99999)).toBe('ZEN99999');
  });

  it('refuses a number with more digits instead of widening the key', () => {
    expect(() => formatTodoKey('ZEN', 5, 100000)).toThrow(KeySpaceExhaustedError);
  });
});

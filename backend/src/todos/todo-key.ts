/** Every key with the configured number of digits is taken; the key is never silently widened. */
export class KeySpaceExhaustedError extends Error {
  constructor(prefix: string, digits: number) {
    super(`Todo key space exhausted: ${prefix} keys have only ${digits} digits.`);
  }
}

/** The n-th todo key of a user, e.g. `formatTodoKey('ZEN', 5, 1)` is `ZEN00001`. */
export function formatTodoKey(prefix: string, digits: number, n: number): string {
  const number = String(n);
  if (number.length > digits) {
    throw new KeySpaceExhaustedError(prefix, digits);
  }
  return prefix + number.padStart(digits, '0');
}

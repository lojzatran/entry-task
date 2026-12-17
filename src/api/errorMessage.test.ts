import type {TFunction} from 'i18next';
import {ApiError} from './client';
import {errorMessage, fieldErrors} from './errorMessage';

const t = ((key: string) => key) as TFunction;

test("shows the backend's detail for a client error", () => {
  const error = new ApiError({
    type: 'about:blank',
    title: 'Conflict',
    status: 409,
    detail: 'This username is already taken.',
  });

  expect(errorMessage(error, t)).toBe('This username is already taken.');
});

test('shows a general message for a server error or a network failure', () => {
  const error = new ApiError({type: 'about:blank', title: 'Internal Server Error', status: 500});

  expect(errorMessage(error, t)).toBe('error.unexpected');
  expect(errorMessage(new TypeError('Failed to fetch'), t)).toBe('error.unexpected');
});

test('collects the violations of a 400 by field', () => {
  const error = new ApiError({
    type: 'about:blank',
    title: 'Bad Request',
    status: 400,
    violations: [
      {field: 'password', message: 'Too short'},
      {message: 'Provide at least one field to change'},
    ],
  });

  expect(fieldErrors(error)).toEqual({password: 'Too short'});
  expect(fieldErrors(new TypeError('Failed to fetch'))).toEqual({});
  expect(fieldErrors(null)).toEqual({});
});

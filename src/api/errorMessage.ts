import type {TFunction} from 'i18next';
import {ApiError} from './client';

/**
 * What to tell the user about a failed request. The backend writes its 4xx details for them, e.g.
 * "This username is already taken."; a 5xx or a network failure gets a general message.
 */
export const errorMessage = (error: Error, t: TFunction) =>
  error instanceof ApiError && error.status < 500 ? error.message : t('error.unexpected');

/** The backend's message for each invalid field of a 400, by field name. */
export function fieldErrors(error: Error | null): Record<string, string> {
  const violations = error instanceof ApiError ? (error.problem.violations ?? []) : [];
  return Object.fromEntries(
    violations.flatMap(({field, message}) => (field ? [[field, message]] : []))
  );
}

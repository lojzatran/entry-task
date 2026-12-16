import {apiFetch, ApiError} from './client';
import type {components, paths} from './schema';

export type User = components['schemas']['User'];
export type Registration =
  paths['/api/auth/register']['post']['requestBody']['content']['application/json'];
export type Credentials =
  paths['/api/auth/login']['post']['requestBody']['content']['application/json'];

/** The signed-in user, or null without a valid session. */
export async function getCurrentUser(): Promise<User | null> {
  try {
    return await apiFetch<User>('/api/auth/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

/** Creates the account and signs in. */
export const register = (registration: Registration) =>
  apiFetch<User>('/api/auth/register', 'POST', registration);

export const login = (credentials: Credentials) =>
  apiFetch<User>('/api/auth/login', 'POST', credentials);

export const logout = () => apiFetch<void>('/api/auth/logout', 'POST');

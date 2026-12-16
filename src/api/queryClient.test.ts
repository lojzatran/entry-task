/**
 * @jest-environment node
 */
import {MutationObserver} from '@tanstack/react-query';
import {ApiError} from './client';
import {createQueryClient, queryKeys, setSignedInUser} from './queryClient';
import type {Todo} from './todos';

const user = {id: '0b7c8e4e-2f7c-4c3a-9d1e-5a6b7c8d9e0f', username: 'alice'};
const todo: Todo = {key: 'ZEN00001', title: 'Buy milk', description: null, completed: false};

const apiError = (status: number) => new ApiError({type: 'about:blank', title: 'Error', status});

function signedInClient() {
  const queryClient = createQueryClient();
  queryClient.setQueryData(queryKeys.me, user);
  queryClient.setQueryData(queryKeys.todos, [todo]);
  queryClient.setQueryData(queryKeys.todo(todo.key), todo);
  return queryClient;
}

test('a 401 from a query signs the user out', async () => {
  const queryClient = signedInClient();

  await expect(
    queryClient.fetchQuery({queryKey: ['todos', 'x'], queryFn: () => Promise.reject(apiError(401))})
  ).rejects.toThrow(ApiError);

  expect(queryClient.getQueryData(queryKeys.me)).toBeNull();
});

test('a 401 from a mutation signs the user out', async () => {
  const queryClient = signedInClient();
  const mutation = new MutationObserver(queryClient, {
    mutationFn: () => Promise.reject(apiError(401)),
  });

  await expect(mutation.mutate()).rejects.toThrow(ApiError);

  expect(queryClient.getQueryData(queryKeys.me)).toBeNull();
});

test('other errors keep the user signed in', async () => {
  const queryClient = signedInClient();

  await expect(
    queryClient.fetchQuery({queryKey: ['todos', 'x'], queryFn: () => Promise.reject(apiError(404))})
  ).rejects.toThrow(ApiError);

  expect(queryClient.getQueryData(queryKeys.me)).toEqual(user);
});

test('retries a query once after a server error but not after a client error', () => {
  const {retry} = createQueryClient().getDefaultOptions().queries!;
  const shouldRetry = retry as (failureCount: number, error: Error) => boolean;

  expect(shouldRetry(0, apiError(404))).toBe(false);
  expect(shouldRetry(0, apiError(500))).toBe(true);
  expect(shouldRetry(1, apiError(500))).toBe(false);
  expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true);
});

test('signing in or out drops cached todos of the previous user', () => {
  for (const nextUser of [null, {...user, username: 'bob'}]) {
    const queryClient = signedInClient();

    setSignedInUser(queryClient, nextUser);

    expect(queryClient.getQueryData(queryKeys.me)).toEqual(nextUser);
    expect(queryClient.getQueryData(queryKeys.todos)).toBeUndefined();
    expect(queryClient.getQueryData(queryKeys.todo(todo.key))).toBeUndefined();
  }
});

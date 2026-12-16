/**
 * @jest-environment node
 */
import {getCurrentUser} from './auth';
import {ApiError} from './client';

const fetchMock = jest.spyOn(globalThis, 'fetch');

afterEach(() => fetchMock.mockReset());

const problem = (status: number) =>
  new Response(JSON.stringify({type: 'about:blank', title: 'Error', status}), {
    status,
    headers: {'Content-Type': 'application/problem+json'},
  });

test('getCurrentUser returns the user of the session', async () => {
  const user = {id: '0b7c8e4e-2f7c-4c3a-9d1e-5a6b7c8d9e0f', username: 'alice'};
  fetchMock.mockResolvedValue(Response.json(user));

  await expect(getCurrentUser()).resolves.toEqual(user);
});

test('getCurrentUser returns null without a session', async () => {
  fetchMock.mockResolvedValue(problem(401));

  await expect(getCurrentUser()).resolves.toBeNull();
});

test('getCurrentUser passes other errors on', async () => {
  fetchMock.mockResolvedValue(problem(500));

  await expect(getCurrentUser()).rejects.toThrow(ApiError);
});

/**
 * @jest-environment node
 */
// jsdom has no fetch or Response; Node has both.
import {ApiError, apiFetch} from './client';

const fetchMock = jest.spyOn(globalThis, 'fetch');

afterEach(() => fetchMock.mockReset());

const json = (body: unknown, status = 200, contentType = 'application/json') =>
  new Response(JSON.stringify(body), {status, headers: {'Content-Type': contentType}});

test('sends JSON with the session cookie and returns the parsed body', async () => {
  fetchMock.mockResolvedValue(json({key: 'ZEN00001'}, 201));

  await expect(apiFetch('/api/todos', 'POST', {title: 'Buy milk'})).resolves.toEqual({
    key: 'ZEN00001',
  });
  expect(fetchMock).toHaveBeenCalledWith('/api/todos', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
    body: '{"title":"Buy milk"}',
  });
});

test('returns undefined for 204', async () => {
  fetchMock.mockResolvedValue(new Response(null, {status: 204}));

  await expect(apiFetch('/api/todos/ZEN00001', 'DELETE')).resolves.toBeUndefined();
});

test('throws problem details from the backend as ApiError', async () => {
  const problem = {
    type: 'about:blank',
    title: 'Bad Request',
    status: 400,
    detail: 'Invalid request body',
    violations: [{field: 'title', message: 'Required'}],
  };
  fetchMock.mockResolvedValue(json(problem, 400, 'application/problem+json'));

  const error = await apiFetch('/api/todos', 'POST', {}).catch((e: unknown) => e);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({status: 400, message: 'Invalid request body', problem});
});

test('turns an error response without problem details into ApiError', async () => {
  fetchMock.mockResolvedValue(
    new Response('proxy error', {status: 500, statusText: 'Internal Server Error'})
  );

  const error = await apiFetch('/api/todos').catch((e: unknown) => e);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({
    status: 500,
    problem: {type: 'about:blank', title: 'Internal Server Error', status: 500},
  });
});

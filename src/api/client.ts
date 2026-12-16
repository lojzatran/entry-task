import type {components} from './schema';

export type ProblemDetails = components['schemas']['ProblemDetails'];

/** A response outside 2xx, as RFC 9457 problem details whatever the body was. */
export class ApiError extends Error {
  readonly status: number;

  constructor(readonly problem: ProblemDetails) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiError';
    this.status = problem.status;
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

/**
 * Calls the API with the session cookie and returns the parsed JSON body, or undefined for
 * 204. Throws ApiError for any status outside 2xx; network failures reject as fetch does.
 */
export async function apiFetch<T>(
  path: string,
  method: Method = 'GET',
  body?: unknown
): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : {'Content-Type': 'application/json'}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new ApiError(await readProblem(response));
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

async function readProblem(response: Response): Promise<ProblemDetails> {
  if (response.headers.get('Content-Type')?.startsWith('application/problem+json')) {
    return (await response.json()) as ProblemDetails;
  }
  // Not from the backend's error filter, e.g. the dev proxy's 500 while the backend is down.
  return {type: 'about:blank', title: response.statusText || 'Error', status: response.status};
}

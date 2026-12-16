import {MutationCache, QueryCache, QueryClient} from '@tanstack/react-query';
import type {User} from './auth';
import {ApiError} from './client';

export const queryKeys = {
  me: ['me'] as const,
  todos: ['todos'] as const,
  todo: (key: string) => ['todos', key] as const,
};

/**
 * Records who signed in or out. Cached todos belong to the previous user, so they go in both
 * directions: after sign-out nothing of theirs stays, after sign-in nothing of someone else's.
 */
export function setSignedInUser(queryClient: QueryClient, user: User | null) {
  queryClient.removeQueries({queryKey: queryKeys.todos});
  queryClient.setQueryData(queryKeys.me, user);
}

export function createQueryClient() {
  // A 401 from any request means the session is gone (expired, or signed out elsewhere). Clearing
  // the current user sends the app to /login, as the routes only render for a signed-in user.
  // Cached todos stay until the next sign-in: removing a query that a page still observes would
  // only make it fetch again. A failed sign-in is a 401 too and changes nothing.
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) {
      queryClient.setQueryData(queryKeys.me, null);
    }
  };

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({onError}),
    mutationCache: new MutationCache({onError}),
    defaultOptions: {
      queries: {
        // A 4xx answers the same on every try; anything else (backend down) gets one more.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status < 500) && failureCount < 1,
      },
    },
  });
  return queryClient;
}

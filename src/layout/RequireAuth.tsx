import {Navigate, Outlet, useOutletContext} from 'react-router';
import type {User} from '../api/auth';
import {useCurrentUser} from '../api/hooks';
import {QueryState} from './QueryState';
import {TopBar} from './TopBar';

/**
 * The pages of a signed-in user, under the top bar. Without a session it goes to /login; that is
 * also where signing out, or a 401 from any request, ends up, as both clear the current user.
 */
export function RequireAuth() {
  const currentUser = useCurrentUser();

  return (
    <QueryState query={currentUser}>
      {(user) =>
        user ? (
          <>
            <TopBar user={user} />
            <main>
              <Outlet context={user} />
            </main>
          </>
        ) : (
          <Navigate to="/login" replace />
        )
      }
    </QueryState>
  );
}

/** The signed-in user, in a page under RequireAuth. */
export const useSignedInUser = () => useOutletContext<User>();

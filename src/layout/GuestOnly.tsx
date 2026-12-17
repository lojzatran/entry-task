import {useTranslation} from 'react-i18next';
import {Navigate, Outlet} from 'react-router';
import {useCurrentUser} from '../api/hooks';
import {Spinner} from '../components';
import styles from './QueryState.module.css';

/**
 * Login and register. A signed-in user goes to the list, which is also how a successful sign-in
 * leaves these pages. If the session cannot be checked (backend down), the form still shows and
 * its own request reports the error.
 */
export function GuestOnly() {
  const {t} = useTranslation();
  const {data: user, isPending} = useCurrentUser();

  if (isPending) {
    return (
      <div className={styles.state}>
        <Spinner size="large" label={t('query.loading')} />
      </div>
    );
  }
  return user ? <Navigate to="/" replace /> : <Outlet />;
}

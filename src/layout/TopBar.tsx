import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import type {User} from '../api/auth';
import {errorMessage} from '../api/errorMessage';
import {useLogout} from '../api/hooks';
import {Alert, Button, Logo} from '../components';
import styles from './TopBar.module.css';

/** Logo, the signed-in user's name and Log out, which the prototype does not have. */
export function TopBar({user}: {user: User}) {
  const {t} = useTranslation();
  const logout = useLogout();

  return (
    <header className={styles.top}>
      <div className={styles.bar}>
        <Link to="/" className={styles.home}>
          <Logo />
        </Link>
        <div className={styles.user}>
          <span className={styles.name}>{user.username}</span>
          <Button variant="ghost" loading={logout.isPending} onClick={() => logout.mutate()}>
            {t('topBar.logOut')}
          </Button>
        </div>
      </div>
      {logout.isError && (
        <div className={styles.error}>
          <Alert>{errorMessage(logout.error, t)}</Alert>
        </div>
      )}
    </header>
  );
}

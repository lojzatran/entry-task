import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {useLogin} from '../../api/hooks';
import {AuthForm} from './AuthForm';

export function LoginPage() {
  const {t} = useTranslation();
  const login = useLogin();

  return (
    <AuthForm
      title={t('login.title')}
      heading={t('login.heading')}
      intro={t('login.intro')}
      submitLabel={t('login.submit')}
      passwordAutoComplete="current-password"
      mutation={login}
      footer={
        <>
          {t('login.noAccount')} <Link to="/register">{t('login.register')}</Link>
        </>
      }
    />
  );
}

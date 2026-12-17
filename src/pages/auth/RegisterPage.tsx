import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {useRegister} from '../../api/hooks';
import {AuthForm} from './AuthForm';

export function RegisterPage() {
  const {t} = useTranslation();
  const register = useRegister();

  return (
    <AuthForm
      title={t('register.title')}
      heading={t('register.heading')}
      intro={t('register.intro')}
      submitLabel={t('register.submit')}
      passwordAutoComplete="new-password"
      mutation={register}
      footer={
        <>
          {t('register.haveAccount')} <Link to="/login">{t('register.logIn')}</Link>
        </>
      }
    />
  );
}

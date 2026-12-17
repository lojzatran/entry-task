import {useTranslation} from 'react-i18next';
import logo from '../../assets/logo-wordmark.svg';
import styles from './Logo.module.css';

type LogoProps = {
  /** In px: 28 in the top bar, 32 on the login and register pages. */
  height?: 28 | 32;
};

export function Logo({height = 28}: LogoProps) {
  const {t} = useTranslation();
  return <img src={logo} alt={t('app.title')} height={height} className={styles.logo} />;
}

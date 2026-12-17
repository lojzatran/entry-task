import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {TodoHeading} from './TodoHeading';
import styles from './TodoNotFound.module.css';

/** A todo that does not exist, was deleted or belongs to someone else: the API answers 404. */
export function TodoNotFound() {
  const {t} = useTranslation();

  return (
    <>
      <Helmet>
        <title>{t('todoNotFound.heading')}</title>
      </Helmet>
      <TodoHeading title={t('todoNotFound.heading')} />
      <p className={styles.text}>{t('todoNotFound.text')}</p>
    </>
  );
}

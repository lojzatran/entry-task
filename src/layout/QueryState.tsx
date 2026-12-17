import type {UseQueryResult} from '@tanstack/react-query';
import type {ReactNode} from 'react';
import {useTranslation} from 'react-i18next';
import {ApiError} from '../api/client';
import {errorMessage} from '../api/errorMessage';
import {Alert, Button, Spinner} from '../components';
import styles from './QueryState.module.css';

type QueryStateProps<T> = {
  query: UseQueryResult<T>;
  /** Shown in place of the error when the request answers 404. */
  notFound?: ReactNode;
  children: (data: T) => ReactNode;
};

/** Renders a query's data, a spinner while it loads, or its error with a way to try again. */
export function QueryState<T>({query, notFound, children}: QueryStateProps<T>) {
  const {t} = useTranslation();

  if (query.isPending) {
    return (
      <div className={styles.state}>
        <Spinner size="large" label={t('query.loading')} />
      </div>
    );
  }
  if (query.isError) {
    if (notFound && query.error instanceof ApiError && query.error.status === 404) {
      return notFound;
    }
    return (
      <div className={styles.state}>
        <Alert>{errorMessage(query.error, t)}</Alert>
        <Button variant="ghost" loading={query.isFetching} onClick={() => query.refetch()}>
          {t('query.retry')}
        </Button>
      </div>
    );
  }
  return children(query.data);
}

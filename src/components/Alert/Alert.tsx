import type {ReactNode} from 'react';
import styles from './Alert.module.css';

/** An error message, e.g. a failed request; screen readers announce it when it appears. */
export function Alert({children}: {children: ReactNode}) {
  return (
    <div role="alert" className={styles.alert}>
      {children}
    </div>
  );
}

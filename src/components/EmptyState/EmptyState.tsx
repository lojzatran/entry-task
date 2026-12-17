import type {ReactNode} from 'react';
import emptyStateImage from '../../assets/empty-state.svg';
import styles from './EmptyState.module.css';

type EmptyStateProps = {
  title: string;
  children?: ReactNode;
};

export function EmptyState({title, children}: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      {/* Decorative: the title says what the picture shows. */}
      <img src={emptyStateImage} alt="" width={150} height={130} className={styles.image} />
      <p className={styles.title}>{title}</p>
      {children && <p className={styles.text}>{children}</p>}
    </div>
  );
}

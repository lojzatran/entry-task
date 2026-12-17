import {classNames} from '../../utils/classNames';
import styles from './Spinner.module.css';

type SpinnerProps = {
  size?: 'small' | 'large';
  /** Announced to screen readers. Leave it out where the surrounding control says it is busy. */
  label?: string;
};

export function Spinner({size = 'small', label}: SpinnerProps) {
  const spinner = <span aria-hidden="true" className={classNames(styles.spinner, styles[size])} />;

  if (label === undefined) {
    return spinner;
  }
  return (
    <span role="status" className={styles.status}>
      {spinner}
      <span className={styles.label}>{label}</span>
    </span>
  );
}

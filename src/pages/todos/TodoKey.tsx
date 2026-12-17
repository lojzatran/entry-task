import styles from './TodoKey.module.css';

/** The todo's key, e.g. ZEN00001, next to its title. */
export function TodoKey({value}: {value: string}) {
  return <span className={styles.key}>{value}</span>;
}

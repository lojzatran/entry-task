import type {ComponentProps, ReactNode} from 'react';
import {Icon} from '../Icon/Icon';
import styles from './Checkbox.module.css';

type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'children' | 'className'> & {
  /** A visible label. Without one, name the checkbox with aria-label. */
  children?: ReactNode;
};

/** A native checkbox drawn as the prototype's round check. */
export function Checkbox({children, ...props}: CheckboxProps) {
  const box = (
    <span className={styles.box}>
      <input {...props} type="checkbox" className={styles.input} />
      <Icon name="check" className={styles.check} />
    </span>
  );

  if (children === undefined) {
    return box;
  }
  return (
    <label className={styles.label}>
      {box}
      {children}
    </label>
  );
}

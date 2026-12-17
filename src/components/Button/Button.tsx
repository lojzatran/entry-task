import type {ComponentProps} from 'react';
import {classNames} from '../../utils/classNames';
import {Spinner} from '../Spinner/Spinner';
import styles from './Button.module.css';

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'ghost' | 'danger';
  /** Full width of the container. */
  block?: boolean;
  /** Disables the button and shows a spinner while a request runs. */
  loading?: boolean;
};

/** A pill button. Icons go in children, e.g. <Button>Log in <Icon name="forward" /></Button>. */
export function Button({
  variant = 'primary',
  block = false,
  loading = false,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classNames(styles.button, styles[variant], block && styles.block, className)}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

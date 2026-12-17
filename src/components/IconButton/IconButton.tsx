import type {ComponentProps} from 'react';
import {classNames} from '../../utils/classNames';
import {Icon, type IconName} from '../Icon/Icon';
import styles from './IconButton.module.css';

type IconButtonProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  icon: IconName;
  /** The accessible name; the button shows only the icon. */
  label: string;
  /** plain: transparent, like the quick actions trigger; filled: gray circle, like Back. */
  variant?: 'plain' | 'filled';
};

export function IconButton({
  icon,
  label,
  variant = 'plain',
  type = 'button',
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      className={classNames(styles.button, styles[variant], className)}
    >
      <Icon name={icon} />
    </button>
  );
}

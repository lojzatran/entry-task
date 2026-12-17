import type {ComponentProps} from 'react';
import {classNames} from '../../utils/classNames';
import styles from './Card.module.css';

export function Card({className, ...props}: ComponentProps<'div'>) {
  return <div {...props} className={classNames(styles.card, className)} />;
}

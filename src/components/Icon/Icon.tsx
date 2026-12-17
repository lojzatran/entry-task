import addIcon from '../../assets/icons/icon-add.svg';
import backIcon from '../../assets/icons/icon-backwards.svg';
import checkIcon from '../../assets/icons/icon-check.svg';
import forwardIcon from '../../assets/icons/icon-forward.svg';
import hideIcon from '../../assets/icons/icon-hide.svg';
import moreIcon from '../../assets/icons/icon-more.svg';
import showIcon from '../../assets/icons/icon-show.svg';
import {classNames} from '../../utils/classNames';
import styles from './Icon.module.css';

const icons = {
  add: addIcon,
  back: backIcon,
  check: checkIcon,
  forward: forwardIcon,
  hide: hideIcon,
  more: moreIcon,
  show: showIcon,
};

export type IconName = keyof typeof icons;

type IconProps = {
  name: IconName;
  className?: string;
};

/**
 * A 16px icon from src/assets/icons in the current text color. Vite imports an SVG as a URL, so
 * the file is used as a mask over a currentColor background; an <img> could not take the color.
 * Decorative: the control around it carries the accessible name.
 */
export function Icon({name, className}: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={classNames(styles.icon, className)}
      style={{maskImage: `url("${icons[name]}")`}}
    />
  );
}

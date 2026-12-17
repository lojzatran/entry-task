import {useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';
import {classNames} from '../../utils/classNames';
import {IconButton} from '../IconButton/IconButton';
import styles from './Menu.module.css';

export type MenuItem = {
  label: string;
  onSelect: () => void;
  danger?: boolean;
};

type MenuProps = {
  /** The trigger's accessible name, e.g. "More actions for Lunch with Eddie". */
  label: string;
  items: MenuItem[];
};

/**
 * A "more" button that opens a list of actions, following the WAI-ARIA menu button pattern:
 * opening focuses the first item, arrow keys, Home and End move between items, Escape closes and
 * returns focus to the button, Tab or a click outside closes.
 */
export function Menu({label, items}: MenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const triggerId = useId();
  const menuId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    itemRefs.current[0]?.focus();

    const closeOnOutsidePointer = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const focusItem = (index: number) => {
    const count = items.length;
    itemRefs.current[(index + count) % count]?.focus();
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const current = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement);
    const moves: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: items.length - 1,
    };

    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      // Items are out of the tab order, so Tab moves on past the menu.
      setOpen(false);
    } else if (event.key in moves) {
      event.preventDefault();
      focusItem(moves[event.key]);
    }
  };

  return (
    // Menus sit in clickable rows (a todo opens its detail); a click on the menu is not one on the row.
    <div ref={rootRef} className={styles.root} onClick={(event) => event.stopPropagation()}>
      <IconButton
        ref={triggerRef}
        id={triggerId}
        icon="more"
        label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
      />
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          className={styles.menu}
          onKeyDown={onMenuKeyDown}
        >
          {items.map((item, index) => (
            <button
              key={item.label}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={classNames(styles.item, item.danger && styles.danger)}
              onClick={() => {
                close();
                item.onSelect();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

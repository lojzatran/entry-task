/** Joins the class names that are set, e.g. classNames(styles.button, block && styles.block). */
export const classNames = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(' ');

import {useId, type ReactNode} from 'react';
import {classNames} from '../../utils/classNames';
import styles from './Field.module.css';

/** Props that tie the control to its label and error message. */
export type ControlProps = {
  id: string;
  className: string;
  required?: boolean;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
};

type FieldProps = {
  label: string;
  required?: boolean;
  /** Shown under the control, which is then marked invalid. */
  error?: string;
  children: (control: ControlProps) => ReactNode;
};

/** Label, bordered box and error message shared by TextField, TextArea and PasswordField. */
export function Field({label, required, error, children}: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={classNames(styles.field, error && styles.invalid)}>
      <label htmlFor={id} className={styles.label}>
        {required && (
          <span aria-hidden="true" className={styles.required}>
            *{' '}
          </span>
        )}
        {label}
      </label>
      <div className={styles.box}>
        {children({
          id,
          className: styles.control,
          required,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? errorId : undefined,
        })}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

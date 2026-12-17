import type {ComponentProps} from 'react';
import {Field} from './Field';

export type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'className'> & {
  label: string;
  error?: string;
};

export function TextField({label, error, required, ...props}: TextFieldProps) {
  return (
    <Field label={label} required={required} error={error}>
      {(control) => <input {...props} {...control} />}
    </Field>
  );
}

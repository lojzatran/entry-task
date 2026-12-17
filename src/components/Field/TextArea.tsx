import type {ComponentProps} from 'react';
import {Field} from './Field';

type TextAreaProps = Omit<ComponentProps<'textarea'>, 'id' | 'className'> & {
  label: string;
  error?: string;
};

export function TextArea({label, error, required, ...props}: TextAreaProps) {
  return (
    <Field label={label} required={required} error={error}>
      {(control) => <textarea {...props} {...control} />}
    </Field>
  );
}

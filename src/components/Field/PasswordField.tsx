import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {IconButton} from '../IconButton/IconButton';
import {Field} from './Field';
import styles from './Field.module.css';
import type {TextFieldProps} from './TextField';

type PasswordFieldProps = Omit<TextFieldProps, 'type'>;

/** A password input with a button that shows the password as plain text. */
export function PasswordField({label, error, required, ...props}: PasswordFieldProps) {
  const {t} = useTranslation();
  const [visible, setVisible] = useState(false);

  return (
    <Field label={label} required={required} error={error}>
      {(control) => (
        <>
          <input {...props} {...control} type={visible ? 'text' : 'password'} />
          <IconButton
            icon={visible ? 'hide' : 'show'}
            label={visible ? t('passwordField.hide') : t('passwordField.show')}
            className={styles.reveal}
            onClick={() => setVisible(!visible)}
          />
        </>
      )}
    </Field>
  );
}

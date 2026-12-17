import type {UseMutationResult} from '@tanstack/react-query';
import {useState, type FormEvent, type ReactNode} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import type {Credentials, User} from '../../api/auth';
import {errorMessage, fieldErrors} from '../../api/errorMessage';
import {Alert, Button, Card, Icon, Logo, PasswordField, TextField} from '../../components';
import styles from './AuthForm.module.css';

type AuthFormProps = {
  title: string;
  heading: string;
  intro: string;
  submitLabel: string;
  /** Registration asks the password manager for a new password, login for the saved one. */
  passwordAutoComplete: 'current-password' | 'new-password';
  /** Login or register; a success signs in, which leaves the page. */
  mutation: UseMutationResult<User, Error, Credentials>;
  /** The link to the other form. */
  footer: ReactNode;
};

/**
 * Username and password, shared by login and register. Empty fields are caught before the request;
 * every other rule is the backend's, and its messages show under the fields they are about.
 */
export function AuthForm({
  title,
  heading,
  intro,
  submitLabel,
  passwordAutoComplete,
  mutation,
  footer,
}: AuthFormProps) {
  const {t} = useTranslation();
  const [credentials, setCredentials] = useState<Credentials>({username: '', password: ''});
  const [submitted, setSubmitted] = useState(false);

  const missing = {
    username: credentials.username.trim() === '',
    password: credentials.password === '',
  };
  const serverErrors = fieldErrors(mutation.error);
  const error = (field: keyof Credentials) =>
    submitted && missing[field] ? t('form.mandatory') : serverErrors[field];
  const showAlert = mutation.isError && !serverErrors.username && !serverErrors.password;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!missing.username && !missing.password) {
      mutation.mutate({...credentials, username: credentials.username.trim()});
    }
  };

  return (
    <main className={styles.page}>
      <Helmet>
        <title>{title}</title>
      </Helmet>
      <div className={styles.logo}>
        <Logo height={32} />
      </div>
      <Card>
        <h1>{heading}</h1>
        <p className={styles.intro}>{intro}</p>
        <form noValidate onSubmit={onSubmit}>
          <TextField
            label={t('auth.username')}
            required
            autoComplete="username"
            value={credentials.username}
            error={error('username')}
            onChange={(event) => setCredentials({...credentials, username: event.target.value})}
          />
          <PasswordField
            label={t('auth.password')}
            required
            autoComplete={passwordAutoComplete}
            value={credentials.password}
            error={error('password')}
            onChange={(event) => setCredentials({...credentials, password: event.target.value})}
          />
          {showAlert && (
            <div className={styles.alert}>
              <Alert>{errorMessage(mutation.error, t)}</Alert>
            </div>
          )}
          <Button type="submit" block loading={mutation.isPending}>
            {submitLabel} <Icon name="forward" />
          </Button>
        </form>
        <p className={styles.footer}>{footer}</p>
      </Card>
    </main>
  );
}

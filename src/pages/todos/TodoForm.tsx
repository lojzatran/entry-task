import {useState, type FormEvent} from 'react';
import {useTranslation} from 'react-i18next';
import {errorMessage, fieldErrors} from '../../api/errorMessage';
import {Alert, Button, Icon, TextArea, TextField} from '../../components';
import {canSubmit} from '../../utils/form';
import styles from './TodoForm.module.css';

export type TodoValues = {title: string; description: string};

type TodoFormProps = {
  /** What is saved now, empty for a new task. Save compares with it and Discard restores it. */
  saved: TodoValues;
  /** Trimmed values, so the request carries what the backend will store. */
  onSubmit: (values: TodoValues) => void;
  submitting: boolean;
  /** The failed save, shown above the buttons. */
  error: Error | null;
} & ({mode: 'create'; /** Cancel leaves the form. */ onCancel: () => void} | {mode: 'edit'});

/**
 * The task name and description. Create or Save stays disabled until the name is filled in and the
 * values differ from the saved ones, so reverting an edit disables it again.
 */
export function TodoForm(props: TodoFormProps) {
  const {saved, onSubmit, submitting, error} = props;
  const {t} = useTranslation();
  const [values, setValues] = useState(saved);
  const [titleTouched, setTitleTouched] = useState(false);

  const submittable = canSubmit(values, saved, ['title']);
  const serverErrors = fieldErrors(error);
  const titleError =
    titleTouched && values.title.trim() === '' ? t('form.mandatory') : serverErrors.title;

  const discard = () => {
    setValues(saved);
    setTitleTouched(false);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (submittable) {
      onSubmit({title: values.title.trim(), description: values.description.trim()});
    }
  };

  return (
    <form noValidate onSubmit={submit}>
      <TextField
        label={t('todoForm.title')}
        required
        maxLength={255}
        value={values.title}
        error={titleError}
        onChange={(event) => setValues({...values, title: event.target.value})}
        onBlur={() => setTitleTouched(true)}
      />
      <TextArea
        label={t('todoForm.description')}
        maxLength={5000}
        value={values.description}
        error={serverErrors.description}
        onChange={(event) => setValues({...values, description: event.target.value})}
      />
      {error && !serverErrors.title && !serverErrors.description && (
        <div className={styles.alert}>
          <Alert>{errorMessage(error, t)}</Alert>
        </div>
      )}
      <div className={styles.actions}>
        {props.mode === 'create' ? (
          <Button variant="ghost" className={styles.button} onClick={props.onCancel}>
            {t('todoForm.cancel')}
          </Button>
        ) : (
          <Button variant="ghost" className={styles.button} onClick={discard}>
            {t('todoForm.discard')}
          </Button>
        )}
        <Button
          type="submit"
          className={styles.button}
          disabled={!submittable}
          loading={submitting}
        >
          {props.mode === 'create' ? t('todoForm.create') : t('todoForm.save')}{' '}
          <Icon name="forward" />
        </Button>
      </div>
    </form>
  );
}

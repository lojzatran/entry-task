import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate, useParams} from 'react-router';
import {errorMessage} from '../../api/errorMessage';
import {useDeleteTodo, useTodo, useUpdateTodo} from '../../api/hooks';
import type {Todo} from '../../api/todos';
import {Alert, Button, Card, Checkbox, Icon} from '../../components';
import {QueryState} from '../../layout/QueryState';
import {TodoHeading} from './TodoHeading';
import {TodoNotFound} from './TodoNotFound';
import styles from './TodoDetailPage.module.css';
import {editTodoPath} from './paths';

export function TodoDetailPage() {
  const {key} = useParams();
  const todo = useTodo(key!);

  return (
    <Card>
      <QueryState query={todo} notFound={<TodoNotFound />}>
        {(loaded) => <TodoDetail todo={loaded} />}
      </QueryState>
    </Card>
  );
}

/** The todo in full length with Edit, Mark as completed or incomplete, and Delete. */
function TodoDetail({todo}: {todo: Todo}) {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const update = useUpdateTodo();
  const remove = useDeleteTodo();
  const error = update.error ?? remove.error;

  const onDelete = () => remove.mutate(todo.key, {onSuccess: () => navigate('/', {replace: true})});

  return (
    <>
      <Helmet>
        <title>{todo.title}</title>
      </Helmet>
      <TodoHeading title={todo.title} todoKey={todo.key} />
      {todo.description ? (
        <p className={styles.description}>{todo.description}</p>
      ) : (
        <p className={styles.noDescription}>{t('todoDetail.noDescription')}</p>
      )}
      {error && (
        <div className={styles.error}>
          <Alert>{errorMessage(error, t)}</Alert>
        </div>
      )}
      <div className={styles.actions}>
        <Button className={styles.button} onClick={() => navigate(editTodoPath(todo.key))}>
          {t('todo.edit')} <Icon name="forward" />
        </Button>
        <Checkbox
          checked={todo.completed}
          disabled={update.isPending || remove.isPending}
          onChange={() => update.mutate({key: todo.key, changes: {completed: !todo.completed}})}
        >
          {todo.completed ? t('todo.markIncomplete') : t('todo.markCompleted')}
        </Checkbox>
        <Button
          variant="danger"
          className={styles.button}
          loading={remove.isPending}
          onClick={onDelete}
        >
          {t('todo.delete')}
        </Button>
      </div>
    </>
  );
}

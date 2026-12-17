import {useTranslation} from 'react-i18next';
import {Link, useNavigate} from 'react-router';
import {errorMessage} from '../../api/errorMessage';
import {useDeleteTodo, useUpdateTodo} from '../../api/hooks';
import type {Todo} from '../../api/todos';
import {Alert, Checkbox, Menu} from '../../components';
import {classNames} from '../../utils/classNames';
import {TodoKey} from './TodoKey';
import styles from './TodoItem.module.css';
import {editTodoPath, todoPath} from './paths';

/**
 * A todo in the list: its check, the title and description linking to the detail, and the quick
 * actions. The check and the menu sit beside the link, not in it, so each stays its own control.
 */
export function TodoItem({todo}: {todo: Todo}) {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const update = useUpdateTodo();
  const remove = useDeleteTodo();

  const toggle = () => update.mutate({key: todo.key, changes: {completed: !todo.completed}});
  const error = update.error ?? remove.error;

  return (
    <li className={classNames(styles.item, todo.completed && styles.completed)}>
      <Checkbox
        aria-label={t('todo.toggle', {title: todo.title})}
        checked={todo.completed}
        disabled={update.isPending || remove.isPending}
        onChange={toggle}
      />
      <Link to={todoPath(todo.key)} className={styles.body}>
        <span className={styles.title}>
          {todo.title}
          <TodoKey value={todo.key} />
        </span>
        {todo.description && <span className={styles.description}>{todo.description}</span>}
      </Link>
      <Menu
        label={t('todo.actions', {title: todo.title})}
        items={[
          {label: todo.completed ? t('todo.markIncomplete') : t('todo.complete'), onSelect: toggle},
          {label: t('todo.edit'), onSelect: () => navigate(editTodoPath(todo.key))},
          {label: t('todo.delete'), onSelect: () => remove.mutate(todo.key), danger: true},
        ]}
      />
      {error && (
        <div className={styles.error}>
          <Alert>{errorMessage(error, t)}</Alert>
        </div>
      )}
    </li>
  );
}

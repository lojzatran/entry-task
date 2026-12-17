import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate, useParams} from 'react-router';
import {useTodo, useUpdateTodo} from '../../api/hooks';
import type {Todo} from '../../api/todos';
import {Card} from '../../components';
import {QueryState} from '../../layout/QueryState';
import {TodoForm} from './TodoForm';
import {TodoHeading} from './TodoHeading';
import {TodoNotFound} from './TodoNotFound';

export function EditTodoPage() {
  const {key} = useParams();
  const todo = useTodo(key!);

  return (
    <Card>
      <QueryState query={todo} notFound={<TodoNotFound />}>
        {(loaded) => <EditTodo todo={loaded} />}
      </QueryState>
    </Card>
  );
}

function EditTodo({todo}: {todo: Todo}) {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const update = useUpdateTodo();

  return (
    <>
      <Helmet>
        <title>{t('editTodo.title', {title: todo.title})}</title>
      </Helmet>
      <TodoHeading title={todo.title} todoKey={todo.key} />
      {/* A new key is a new form: its state starts from that todo's values. */}
      <TodoForm
        key={todo.key}
        mode="edit"
        saved={{title: todo.title, description: todo.description ?? ''}}
        submitting={update.isPending}
        error={update.error}
        onSubmit={(changes) =>
          update.mutate({key: todo.key, changes}, {onSuccess: () => navigate('/')})
        }
      />
    </>
  );
}

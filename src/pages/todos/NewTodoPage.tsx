import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';
import {useCreateTodo} from '../../api/hooks';
import {Card} from '../../components';
import {TodoForm, type TodoValues} from './TodoForm';
import {TodoHeading} from './TodoHeading';

const empty: TodoValues = {title: '', description: ''};

export function NewTodoPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const create = useCreateTodo();

  return (
    <Card>
      <Helmet>
        <title>{t('newTodo.heading')}</title>
      </Helmet>
      <TodoHeading title={t('newTodo.heading')} />
      <TodoForm
        mode="create"
        saved={empty}
        submitting={create.isPending}
        error={create.error}
        onCancel={() => navigate('/')}
        onSubmit={(values) => create.mutate(values, {onSuccess: () => navigate('/')})}
      />
    </Card>
  );
}

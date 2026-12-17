import {useId} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';
import {useTodos} from '../../api/hooks';
import type {Todo} from '../../api/todos';
import {Button, Card, EmptyState, Icon} from '../../components';
import {QueryState} from '../../layout/QueryState';
import {useSignedInUser} from '../../layout/RequireAuth';
import {TodoItem} from './TodoItem';
import styles from './TodoListPage.module.css';

/** The prototype's date format, e.g. 17 December 2026. */
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function TodoListPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const user = useSignedInUser();
  const todos = useTodos();

  return (
    <Card>
      <Helmet>
        <title>{t('todoList.title')}</title>
      </Helmet>
      <div className={styles.head}>
        <div>
          <h1>{t('todoList.greeting', {username: user.username})}</h1>
          <p className={styles.date}>{dateFormat.format(new Date())}</p>
        </div>
        <Button onClick={() => navigate('/todos/new')}>
          {t('todoList.add')} <Icon name="add" />
        </Button>
      </div>
      <QueryState query={todos}>{(list) => <TodoSections todos={list} />}</QueryState>
    </Card>
  );
}

/** Open todos, or the empty state once none are left, then the completed ones. */
function TodoSections({todos}: {todos: Todo[]}) {
  const {t} = useTranslation();
  const open = todos.filter((todo) => !todo.completed);
  const completed = todos.filter((todo) => todo.completed);

  return (
    <>
      {open.length > 0 ? (
        <TodoSection heading={t('todoList.open')} todos={open} />
      ) : (
        <EmptyState title={t('todoList.emptyTitle')}>{t('todoList.emptyText')}</EmptyState>
      )}
      {completed.length > 0 && <TodoSection heading={t('todoList.completed')} todos={completed} />}
    </>
  );
}

function TodoSection({heading, todos}: {heading: string; todos: Todo[]}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={styles.section}>
      <h2 id={headingId} className={styles.sectionHeading}>
        {heading}
      </h2>
      <ul>
        {todos.map((todo) => (
          <TodoItem key={todo.key} todo={todo} />
        ))}
      </ul>
    </section>
  );
}

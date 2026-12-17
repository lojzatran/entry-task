import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Navigate, Route, Routes} from 'react-router';
import styles from './App.module.css';
import {GuestOnly} from './layout/GuestOnly';
import {RequireAuth} from './layout/RequireAuth';
import {LoginPage} from './pages/auth/LoginPage';
import {RegisterPage} from './pages/auth/RegisterPage';
import {EditTodoPage} from './pages/todos/EditTodoPage';
import {NewTodoPage} from './pages/todos/NewTodoPage';
import {TodoDetailPage} from './pages/todos/TodoDetailPage';
import {TodoListPage} from './pages/todos/TodoListPage';

function App() {
  const {i18n, t} = useTranslation();

  return (
    <div className={styles.wrap}>
      <Helmet
        titleTemplate={`%s - ${t('app.title')}`}
        defaultTitle={t('app.title')}
        htmlAttributes={{lang: i18n.language}}
      >
        <meta name="description" content={t('app.description')} />
      </Helmet>

      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<TodoListPage />} />
          <Route path="/todos/new" element={<NewTodoPage />} />
          <Route path="/todos/:key" element={<TodoDetailPage />} />
          <Route path="/todos/:key/edit" element={<EditTodoPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;

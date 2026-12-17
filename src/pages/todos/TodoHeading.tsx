import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';
import {IconButton} from '../../components';
import {TodoKey} from './TodoKey';
import styles from './TodoHeading.module.css';

type TodoHeadingProps = {
  title: string;
  /** Left out for a todo that does not exist yet. */
  todoKey?: string;
};

/** Back to the list, the page's title and the todo's key, on the detail and the form pages. */
export function TodoHeading({title, todoKey}: TodoHeadingProps) {
  const {t} = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={styles.heading}>
      <IconButton
        variant="filled"
        icon="back"
        label={t('todoHeading.back')}
        onClick={() => navigate('/')}
      />
      <h1>{title}</h1>
      {todoKey && <TodoKey value={todoKey} />}
    </div>
  );
}
